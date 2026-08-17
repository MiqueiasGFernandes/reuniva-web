#!/usr/bin/env python3
"""Inicializa e valida skills locais sem dependências externas."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path


NAME_PATTERN = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
ALLOWED_RESOURCES = {"scripts", "references", "assets"}


def validate_name(name: str) -> None:
    if len(name) > 63 or not NAME_PATTERN.fullmatch(name):
        raise ValueError(
            "o nome deve ter até 63 caracteres e usar apenas letras minúsculas, "
            "números e hífens"
        )


def yaml_string(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def parse_resources(raw_resources: str) -> list[str]:
    if not raw_resources:
        return []

    resources = [item.strip() for item in raw_resources.split(",") if item.strip()]
    invalid = sorted(set(resources) - ALLOWED_RESOURCES)
    if invalid:
        raise ValueError(f"recursos inválidos: {', '.join(invalid)}")
    return list(dict.fromkeys(resources))


def init_skill(args: argparse.Namespace) -> None:
    validate_name(args.name)
    if not 25 <= len(args.short_description) <= 64:
        raise ValueError("short-description deve ter entre 25 e 64 caracteres")
    if f"${args.name}" not in args.default_prompt:
        raise ValueError(f"default-prompt deve mencionar ${args.name}")

    target = args.path.resolve() / args.name
    if target.exists():
        raise FileExistsError(f"a skill já existe: {target}")

    resources = parse_resources(args.resources)
    (target / "agents").mkdir(parents=True)
    for resource in resources:
        (target / resource).mkdir()

    skill_md = (
        "---\n"
        f"name: {args.name}\n"
        f"description: {yaml_string(args.description)}\n"
        "---\n\n"
        f"# {args.display_name}\n\n"
        "## Preparar\n\n"
        "1. Definir o contexto e os critérios de aceite.\n"
        "2. Inspecionar as fontes de verdade aplicáveis.\n\n"
        "## Executar\n\n"
        "1. Descrever o procedimento reutilizável desta skill.\n\n"
        "## Verificar\n\n"
        "1. Executar as verificações proporcionais ao risco.\n"
        "2. Revisar o diff e informar limitações.\n"
    )
    (target / "SKILL.md").write_text(skill_md, encoding="utf-8")

    openai_yaml = (
        "interface:\n"
        f"  display_name: {yaml_string(args.display_name)}\n"
        f"  short_description: {yaml_string(args.short_description)}\n"
        f"  default_prompt: {yaml_string(args.default_prompt)}\n"
    )
    (target / "agents" / "openai.yaml").write_text(openai_yaml, encoding="utf-8")
    print(f"Skill inicializada em {target}")


def extract_frontmatter(skill_md: str) -> dict[str, str]:
    match = re.match(r"\A---\n(.*?)\n---(?:\n|\Z)", skill_md, re.DOTALL)
    if not match:
        raise ValueError("SKILL.md deve começar com frontmatter delimitado por ---")

    metadata: dict[str, str] = {}
    for line in match.group(1).splitlines():
        if ":" not in line:
            raise ValueError(f"linha inválida no frontmatter: {line}")
        key, value = line.split(":", 1)
        metadata[key.strip()] = value.strip()
    return metadata


def validate_skill(args: argparse.Namespace) -> None:
    target = args.skill_path.resolve()
    skill_file = target / "SKILL.md"
    openai_file = target / "agents" / "openai.yaml"

    if not skill_file.is_file():
        raise FileNotFoundError(f"arquivo ausente: {skill_file}")
    if not openai_file.is_file():
        raise FileNotFoundError(f"arquivo ausente: {openai_file}")

    metadata = extract_frontmatter(skill_file.read_text(encoding="utf-8"))
    if set(metadata) != {"name", "description"}:
        raise ValueError("o frontmatter deve conter somente name e description")
    validate_name(metadata["name"])
    if target.name != metadata["name"]:
        raise ValueError("o diretório deve ter o mesmo nome declarado no frontmatter")
    if not metadata["description"]:
        raise ValueError("description não pode ser vazia")

    openai_yaml = openai_file.read_text(encoding="utf-8")
    required_fields = ("display_name:", "short_description:", "default_prompt:")
    missing = [field for field in required_fields if field not in openai_yaml]
    if missing:
        raise ValueError(f"campos ausentes em agents/openai.yaml: {', '.join(missing)}")
    if f"${metadata['name']}" not in openai_yaml:
        raise ValueError("default_prompt deve mencionar a skill com $<nome>")

    print(f"Skill válida: {target}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    init_parser = subparsers.add_parser("init", help="inicializar uma skill local")
    init_parser.add_argument("name")
    init_parser.add_argument("--description", required=True)
    init_parser.add_argument("--display-name", required=True)
    init_parser.add_argument("--short-description", required=True)
    init_parser.add_argument("--default-prompt", required=True)
    init_parser.add_argument("--resources", default="")
    init_parser.add_argument("--path", type=Path, default=Path(".agents/skills"))
    init_parser.set_defaults(handler=init_skill)

    validate_parser = subparsers.add_parser("validate", help="validar uma skill local")
    validate_parser.add_argument("skill_path", type=Path)
    validate_parser.set_defaults(handler=validate_skill)
    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        args.handler(args)
    except (FileExistsError, FileNotFoundError, ValueError) as error:
        parser.error(str(error))
    return 0


if __name__ == "__main__":
    sys.exit(main())

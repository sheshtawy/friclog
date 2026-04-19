const SUBCOMMANDS = [
  'f', 'friction', 'i', 'idea', 'p', 'problem', 'w', 'win',
  'list', 'review', 'search', 'init', 'config', 'completion',
];

const TYPE_VALUES = ['friction', 'idea', 'problem', 'win'];

export function printCompletion(): void {
  // Zsh/bash completion script using eval-based approach
  // Supports: subcommand completion, --type value completion
  const script = `
_fric_completions() {
  local cur prev words
  cur="\${COMP_WORDS[COMP_CWORD]}"
  prev="\${COMP_WORDS[COMP_CWORD-1]}"

  if [[ "$COMP_CWORD" -eq 1 ]]; then
    COMPREPLY=( $(compgen -W "${SUBCOMMANDS.join(' ')}" -- "$cur") )
    return
  fi

  case "$prev" in
    --type|-t)
      COMPREPLY=( $(compgen -W "${TYPE_VALUES.join(' ')}" -- "$cur") )
      return
      ;;
  esac

  case "\${COMP_WORDS[1]}" in
    list)
      COMPREPLY=( $(compgen -W "--week --type" -- "$cur") )
      ;;
    review)
      COMPREPLY=( $(compgen -W "--last-week" -- "$cur") )
      ;;
  esac
}

complete -F _fric_completions fric
complete -F _fric_completions friclog

# zsh compatibility
if [[ -n "\${ZSH_VERSION}" ]]; then
  autoload -U +X bashcompinit && bashcompinit 2>/dev/null
  autoload -U +X compinit && compinit 2>/dev/null
fi
`.trim();

  process.stdout.write(script + '\n');
}

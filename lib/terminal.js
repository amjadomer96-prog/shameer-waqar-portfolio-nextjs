// The contact page's terminal: a command in, lines (and maybe a page to open)
// out. Pure, so it can be tested.
export const HELP = [
  ["services", "what I build"],
  ["work", "every project, by name"],
  ["open <name>", "go to a project"],
  ["stack", "what I build with"],
  ["email", "write to me"],
  ["clear", "empty the screen"],
];

export function run(input, { projects, services, skills, email }) {
  const [cmd = "", ...rest] = input.trim().toLowerCase().split(/\s+/);
  const arg = rest.join(" ");
  switch (cmd) {
    case "":
      return { lines: [] };
    case "help":
      return { lines: HELP.map(([c, d]) => `${c.padEnd(13)}${d}`) };
    case "services":
      return { lines: services };
    case "work":
      return { lines: projects.map((p) => p.name) };
    case "stack":
      return { lines: skills };
    case "email":
      return { lines: [`Opening a message to ${email}`], href: `mailto:${email}` };
    case "clear":
      return { lines: [], clear: true };
    case "open": {
      const p = arg && projects.find((x) => x.slug === arg || x.name.toLowerCase().includes(arg));
      return p ? { lines: [`Opening ${p.name}`], href: `/work/${p.slug}` } : { lines: ["No project by that name. Type work to see them all."] };
    }
    default:
      return { lines: [`${cmd}: not a command here. Type help to see what is.`] };
  }
}

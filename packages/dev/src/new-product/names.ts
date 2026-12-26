export interface Names {
  readonly name: string;
  readonly shown: string;
  readonly snake: string;
  readonly upper: string;
  readonly pascal: string;
  readonly bare: string;
}

const nameShape = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const shownShape = /^[\p{L}\p{N}]+(?:[ -][\p{L}\p{N}]+)*$/u;

export function namesOf(name: string, shown: string): Names {
  if (!nameShape.test(name)) {
    throw new Error(
      `"${name}" cannot be a product's name. Use lower case letters, digits and single dashes, from a letter, as in my-shop`
    );
  }
  if (!shownShape.test(shown)) {
    throw new Error(
      `"${shown}" cannot be the name that people see. Use letters, digits, and single spaces or dashes between them, as in "My shop"`
    );
  }
  if (/template/i.test(`${name} ${shown}`)) {
    throw new Error("a name with template in it cannot be told from the template's own");
  }
  const words = name.split('-');
  const snake = words.join('_');
  return {
    name,
    shown,
    snake,
    upper: snake.toUpperCase(),
    pascal: words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(''),
    bare: words.join(''),
  };
}

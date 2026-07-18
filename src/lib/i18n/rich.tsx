import { Fragment, type ReactNode } from "react";
import { DICTIONARIES, type MessageKey } from "./translate";
import type { Locale } from "./config";

/**
 * Like `t`, but `{name}` placeholders can be replaced with React nodes
 * (links, bold text) so word order can differ between languages.
 */
export function renderRich(
  locale: Locale,
  key: MessageKey,
  nodes: Record<string, ReactNode>,
): ReactNode {
  const template = DICTIONARIES[locale][key];
  return template.split(/(\{\w+\})/).map((part, i) => {
    const match = /^\{(\w+)\}$/.exec(part);
    if (match && match[1] in nodes) {
      return <Fragment key={i}>{nodes[match[1]]}</Fragment>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

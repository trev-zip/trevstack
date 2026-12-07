import { useLinkState, type TypedPath } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { twMerge } from "tailwind-merge";

type NavLinkProps = Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "state"> & {
  href: string | TypedPath;
  state?: unknown;
  activeClass?: string;
  inactiveClass?: string;
};

const baseClass =
  "inline-flex px-1 text-sm text-foreground-subtle transition-colors hover:text-foreground";
const activeClass = "text-foreground";

/**
 * A link styled by whether the location is at or under its path. A link to the root is active
 * only at the root.
 */
export const NavLink = (props: NavLinkProps) => {
  const link = useLinkState(() => props.href);
  const rest = omit(props, "href", "state", "class", "activeClass", "inactiveClass");

  return (
    <a
      {...rest}
      href={props.href}
      state={props.state === undefined ? undefined : JSON.stringify(props.state)}
      aria-current={link.current() ? "page" : undefined}
      data-active={link.active() ? "" : undefined}
      class={twMerge(
        baseClass,
        props.class as never,
        link.active()
          ? twMerge(activeClass, props.activeClass)
          : (props.inactiveClass ?? "inactive"),
      )}
    />
  );
};

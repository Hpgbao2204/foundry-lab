import type { AnchorHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';

/** Links inside Markdown pages: internal paths go through the router (so the GitHub Pages base path is kept), others open in a new tab. */
export function MdLink({ href = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith('/')) return <Link to={href} {...rest}>{children}</Link>;
  return <a href={href} target="_blank" rel="noreferrer" {...rest}>{children}</a>;
}
export const mdComponents = { a: MdLink };

import {
  Children,
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type TdHTMLAttributes,
} from 'react';

type WithChildren = { children?: ReactNode };

function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return textOf((node.props as WithChildren).children);
  return '';
}

function extractHeaders(children: ReactNode): string[] {
  const headers: string[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type !== 'thead') return;
    const row = Children.toArray((child.props as WithChildren).children).find(isValidElement);
    if (!row) return;
    Children.forEach((row.props as WithChildren).children, (cell) => {
      headers.push(textOf(cell).trim());
    });
  });
  return headers;
}

function labelRows(children: ReactNode, headers: string[]): ReactNode {
  return Children.map(children, (section) => {
    if (!isValidElement(section)) return section;

    if (section.type === 'tbody') {
      const rows = Children.map((section.props as WithChildren).children, (row) => {
        if (!isValidElement(row)) return row;
        const cells = Children.map((row.props as WithChildren).children, (cell, index) => {
          if (!isValidElement(cell)) return cell;
          const label = headers[index] ?? '';
          const cellProps = { 'data-label': label } as TdHTMLAttributes<HTMLTableCellElement>;
          return cloneElement(cell as ReactElement<TdHTMLAttributes<HTMLTableCellElement>>, cellProps);
        });
        return cloneElement(row as ReactElement<WithChildren>, undefined, cells);
      });
      return cloneElement(section as ReactElement<WithChildren>, undefined, rows);
    }

    return section;
  });
}

/**
 * 响应式 MDX 表格：
 * - 桌面端渲染为圆角玻璃表格；
 * - 竖屏移动端每行自动折叠成一张带字段标签的小卡片，不再横向挤压或滚动。
 */
export function MdxTable({ children, ...props }: HTMLAttributes<HTMLTableElement>) {
  const headers = extractHeaders(children);
  const body = labelRows(children, headers);
  const isKeyValue = headers.length === 2;

  return (
    <div className={`tf-table-wrap${isKeyValue ? ' tf-table-kv' : ''}`} tabIndex={0}>
      <table {...props} className="tf-table">
        {body}
      </table>
    </div>
  );
}

import { cn } from '../../lib/cn.js';

export default function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag
      className={cn(
        'rounded-(--radius-card) bg-white shadow-(--shadow-card) ring-1 ring-slate-100',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

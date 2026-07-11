interface BadgeProps {
  text: string;
  variant?: 'default' | 'primary' | 'success' | 'info' | 'warning';
}

const variantClass: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'badge badge--default',
  primary: 'badge badge--primary',
  success: 'badge badge--success',
  info: 'badge badge--info',
  warning: 'badge badge--warning',
};

export function Badge({ text, variant = 'default' }: BadgeProps) {
  return <span className={variantClass[variant]}>{text}</span>;
}

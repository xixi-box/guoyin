import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  backTo?: string;
  right?: React.ReactNode;
}

export function PageHeader({ title, subtitle, showBack = true, backTo, right }: PageHeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="page-header">
      {showBack && (
        <button className="page-header__back" onClick={() => (backTo ? navigate(backTo) : navigate(-1))} aria-label="返回">
          <ChevronLeft size={22} />
        </button>
      )}
      <div className="page-header__title">
        <h1>{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {right && <div className="page-header__right">{right}</div>}
    </header>
  );
}

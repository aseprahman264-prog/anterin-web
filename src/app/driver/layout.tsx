import DriverShell from '@/components/driver/DriverShell';

export const instant = false;

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return <DriverShell>{children}</DriverShell>;
}
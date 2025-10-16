import { Eye } from 'lucide-react';

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="bg-primary/20 text-primary p-2 rounded-lg">
        <Eye className="w-6 h-6" />
      </div>
      <h1 className="text-2xl font-bold text-foreground font-headline">
        Care Vision
      </h1>
    </div>
  );
}

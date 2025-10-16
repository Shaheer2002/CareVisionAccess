import { Eye } from 'lucide-react';

export function Brand() {
  return (
    <div className="flex items-center gap-3 justify-center mb-8">
      <div className="bg-primary/20 text-primary p-3 rounded-xl">
        <Eye className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-bold text-foreground font-headline">
        Care Vision
      </h1>
    </div>
  );
}

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { handleImgFallback } from '@/lib/images';

export default function WorkCard({ work }: { work: any }) {
  const img = work.preview_url ?? (Array.isArray(work.images) && work.images[0]) ?? work.image_url ?? '/uploads/placeholder.png';

  return (
    <Card className="shadow-sm hover:shadow-md transition">
      <div className="h-44 overflow-hidden rounded-t-lg bg-muted">
        <img src={img} alt={work.title} onError={(e:any)=>handleImgFallback(e)} className="w-full h-full object-cover" />
      </div>
      <CardContent>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-sm truncate">{work.title}</CardTitle>
            <p className="text-xs text-muted-foreground line-clamp-2">{work.description}</p>
          </div>
          {work.featured === 'true' || work.featured === true ? (
            <Badge className="ml-2">Featured</Badge>
          ) : null}
        </div>
        {Array.isArray(work.tags) && work.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {work.tags.map((t:string)=> <Badge variant="outline" key={t} className="text-xs">{t}</Badge>)}
          </div>
        )}
        {work.link && (
          <div className="mt-3 text-sm">
            <a href={work.link} target="_blank" rel="noreferrer" className="text-primary underline">Visit</a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

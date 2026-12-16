'use client';
import Image from 'next/image';
import { useState } from 'react';

export default function Gallery({ images, lang }) {
  const [i, setI] = useState(0);
  return (
    <div className="gal">
      <div className="gal-main"><Image key={images[i].src} src={images[i].src} alt={images[i].alt[lang]} fill sizes="(min-width:960px) 50vw, 100vw" priority={i === 0} style={{ objectPosition: '50% 30%' }} /></div>
      <div className="thumbs" role="list">
        {images.map((im, k) => (
          <button key={im.src} role="listitem" aria-current={k === i} aria-label={im.alt[lang]} onClick={() => setI(k)}>
            <Image src={im.src} alt="" width={152} height={152} />
          </button>
        ))}
      </div>
    </div>
  );
}

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { siteUrl } from './paths.js';

export function Link({ href, ...props }) {
  return <a href={siteUrl(href)} {...props} />;
}

export function Button({ href, variant = 'primary', className = '', children, ...props }) {
  const classes = 'button button-' + variant + ' ' + className;
  return href ? <Link href={href} className={classes} {...props}>{children}</Link> : <button type="button" className={classes} {...props}>{children}</button>;
}

export function Kicker({ children }) {
  return <p className="kicker"><span aria-hidden="true" />{children}</p>;
}

export function PageIntro({ eyebrow, title, accent, children, image, className = '' }) {
  return <section className={'page-intro ' + (image ? 'page-intro-image ' : '') + className}>
    {image && <img src={siteUrl(image)} alt="" fetchPriority="high" />}
    <div className="wrap"><Kicker>{eyebrow}</Kicker><h1 className="display">{title} <em>{accent}</em></h1>{children && <div className="page-lede">{children}</div>}</div>
  </section>;
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  return <dialog className="modal" ref={ref} aria-label={title} onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}><div className="modal-inner">
    <button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close dialog"><X size={21} /></button>
    <Kicker>FORGE demonstration</Kicker><h2>{title}</h2>{children}
  </div></dialog>;
}

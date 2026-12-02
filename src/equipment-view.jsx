import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';

export function Equipment({ onFailure }) {
  const mount = useRef(null);
  const engine = useRef(null);
  const failure = useRef(onFailure);
  const audio = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [model, setModel] = useState('barbell');
  const [sound, setSound] = useState(false);
  useEffect(() => {
    let active = true;
    const element = mount.current;
    function fail() {
      if (!active) return;
      setFailed(true);
      failure.current();
    }
    import('./scene.js').then(({ createScene }) => {
      if (!active) return;
      engine.current = createScene(element, fail);
      if (engine.current) setReady(true);
    }).catch(fail);
    return () => {
      active = false;
      engine.current?.dispose();
      engine.current = null;
      audio.current?.close().catch(() => {});
    };
  }, []);
  function playClick(context = audio.current) {
    if (!context || context.state !== 'running') return;
    const start = context.currentTime;
    for (const [frequency, volume] of [[166, .055], [437, .026], [760, .012]]) {
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(frequency, start);
      envelope.gain.setValueAtTime(.001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + .012);
      envelope.gain.exponentialRampToValueAtTime(.001, start + .13);
      tone.connect(envelope).connect(context.destination);
      tone.start(start);
      tone.stop(start + .14);
    }
  }
  async function toggleSound() {
    if (sound) {
      setSound(false);
      return;
    }
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
      setSound(true);
      playClick();
    } catch {
      setSound(false);
    }
  }
  function choose(value) {
    setModel(value);
    engine.current?.setModel(value);
    if (sound) playClick();
  }
  function rotate(delta) {
    engine.current?.turn(delta);
    if (sound) playClick();
  }
  return <div className={'equipment-stage' + (ready && !failed ? ' ready' : '')} aria-label="Interactive equipment showcase">
    <div className="equipment-canvas" ref={mount} />
    {!ready && !failed && <p className="scene-loading meta" role="status">Opening 3D studio…</p>}
    {ready && !failed && <div className="equipment-controls">
      <div className="studio-title"><span className="signal" /> <span>Equipment studio</span></div>
      <div className="studio-switch" aria-label="Equipment">
        <button type="button" aria-pressed={model === 'barbell'} onClick={() => choose('barbell')}>Barbell</button>
        <button type="button" aria-pressed={model === 'plate'} onClick={() => choose('plate')}>Plate</button>
      </div>
      <div className="studio-rotation">
        <button className="icon-button" type="button" aria-label="Rotate equipment left" onClick={() => rotate(-0.5)}><RotateCcw size={16} /></button>
        <button className="icon-button" type="button" aria-label="Rotate equipment right" onClick={() => rotate(0.5)}><RotateCw size={16} /></button>
        <span className="meta">Drag to rotate</span>
        {typeof window.AudioContext === 'function' && <button className="icon-button studio-audio" type="button" aria-label="Studio sound" aria-pressed={sound} onClick={toggleSound}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>}
      </div>
    </div>}
  </div>;
}

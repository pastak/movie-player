import { useLayoutEffect, useRef } from "react";
import { formatTime, sortEntries, useCodegolfDisplayState, useRemainingSec, useShowIntro } from "../libs/codegolf";
import { YapcBackground } from "../YapcBackground";
import { QrCode } from "./QrCode";
import styles from './Codegolf.module.css';

const rankingSize = 8;
// 残り時間がこの秒数以下になったら色を変える
const warningSec = 30;
// 紹介文の文字サイズ（vw）。枠に収まるまで最大から少しずつ小さくする
const introFontSize = {max: 1.5, min: 0.6, step: 0.05};

// 紹介文を入力されたまま全文表示する。長いときは枠に収まるよう文字を小さくする
const Intro = ({text}: {text: string}) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const fit = () => {
      const el = ref.current;
      if (!el) return;
      let size = introFontSize.max;
      el.style.fontSize = `${size}vw`;
      while (el.scrollHeight > el.clientHeight && size > introFontSize.min) {
        size -= introFontSize.step;
        el.style.fontSize = `${size}vw`;
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [text]);
  return <div ref={ref} className={styles.intro}>{text}</div>;
}

export const Display = () => {
  const state = useCodegolfDisplayState();
  const remainingSec = useRemainingSec(state.timer);
  const ranking = sortEntries(state).slice(0, rankingSize);
  const timerClassName = [
    styles.panel,
    remainingSec === 0 ? styles.timerFinished : remainingSec <= warningSec ? styles.timerWarning : ''
  ].join(' ');
  const intro = state.intro.trim();
  const showIntro = useShowIntro(state) && intro !== '';

  return <div className={styles.screen}>
    <YapcBackground />
    <div className={styles.capture} />
    <section className={timerClassName}>
      <div className={styles.label}>残り</div>
      <div className={styles.timerValue}>{formatTime(remainingSec)}</div>
    </section>
    <section className={styles.panel}>
      {
        showIntro ? <>
          <div className={styles.label}>{state.challenger || '現在の挑戦者'}</div>
          <Intro text={intro} />
        </> : <>
          <div className={styles.label}>現在の挑戦者</div>
          <div className={styles.challengerName}>{state.challenger || ' '}</div>
        </>
      }
    </section>
    <div className={styles.side}>
      <section className={`${styles.panel} ${styles.ranking}`}>
        <div className={styles.label}>ランキング</div>
        <ol className={styles.rankingList}>
          {
            ranking.map((entry, index) => <li key={entry.id}>
              <span className={styles.rank}>{index + 1}位</span>
              <span className={styles.name}>{entry.name}</span>
            </li>)
          }
        </ol>
      </section>
      <div className={styles.qr}>
        {state.qrText && <QrCode text={state.qrText} />}
      </div>
    </div>
  </div>
}

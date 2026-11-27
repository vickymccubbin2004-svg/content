import React from "react";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";

const handwriting = "Caveat";
const titleFont = "Mountains of Christmas";

loadFont({ family: handwriting, url: staticFile("Caveat.woff2") });
loadFont({
  family: titleFont,
  url: staticFile("MountainsOfChristmas-Bold.woff2"),
  weight: "700",
});

const INK = "#2b3a67";
const LINE_HEIGHT = 175;

// ---------- Snow ----------

const Snow: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const flakes = new Array(70).fill(true).map((_, i) => {
    const size = 6 + random(`size-${i}`) * 16;
    const speed = 1.5 + random(`speed-${i}`) * 3;
    const x0 = random(`x-${i}`) * width;
    const y0 = random(`y-${i}`) * height;
    const y = (y0 + frame * speed) % (height + 40);
    const x = x0 + Math.sin((frame + i * 20) / 30) * 25;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y - 20,
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: "white",
          opacity: 0.35 + random(`o-${i}`) * 0.5,
        }}
      />
    );
  });
  return <AbsoluteFill>{flakes}</AbsoluteFill>;
};

// ---------- Pencil ----------

const Pencil: React.FC<{ readonly lifted: number }> = ({ lifted }) => {
  // SVG pencil pointing down; tip is at bottom-center (30, 400).
  return (
    <svg
      width={60}
      height={400}
      viewBox="0 0 60 400"
      style={{
        position: "absolute",
        left: -30,
        top: -400,
        transformOrigin: "30px 400px",
        rotate: "28deg",
        translate: `0px ${-lifted}px`,
        filter: "drop-shadow(10px 14px 8px rgba(0,0,0,0.3))",
        overflow: "visible",
      }}
    >
      {/* eraser */}
      <rect x={6} y={0} width={48} height={46} rx={10} fill="#f28fa6" />
      {/* ferrule */}
      <rect x={4} y={40} width={52} height={34} fill="#c9ccd3" />
      <rect x={4} y={50} width={52} height={4} fill="#9a9ea8" />
      <rect x={4} y={62} width={52} height={4} fill="#9a9ea8" />
      {/* body */}
      <rect x={6} y={74} width={48} height={236} fill="#f5c542" />
      <rect x={6} y={74} width={16} height={236} fill="#ffd966" />
      <rect x={38} y={74} width={16} height={236} fill="#e0a92e" />
      {/* wood */}
      <polygon points="6,310 54,310 30,382" fill="#f3d2a2" />
      {/* graphite tip */}
      <polygon points="21,355 39,355 30,400" fill={INK} />
    </svg>
  );
};

// ---------- Handwritten line with pencil ----------

type WrittenLineProps = {
  readonly text: string;
  readonly writeDuration: number;
  readonly fontSize: number;
  readonly fontFamily: string;
  readonly color: string;
  readonly showPencil: boolean;
  readonly prefix?: React.ReactNode;
};

const WrittenLine: React.FC<WrittenLineProps> = ({
  text,
  writeDuration,
  fontSize,
  fontFamily,
  color,
  showPencil,
  prefix,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, writeDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0.05, 0.55, 0.95),
  });
  // Pencil bobs up and down as if forming letters
  const bob = Math.abs(Math.sin(frame * 0.9)) * 10;
  const lift = interpolate(frame, [writeDuration, writeDuration + 8], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const pencilOpacity = interpolate(
    frame,
    [writeDuration + 2, writeDuration + 8],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        height: LINE_HEIGHT,
        gap: 22,
      }}
    >
      {prefix}
      <div style={{ position: "relative", display: "inline-block" }}>
        <span
          style={{
            fontFamily,
            fontSize,
            fontWeight: 700,
            color,
            whiteSpace: "nowrap",
            display: "inline-block",
            clipPath: `inset(-30% ${(1 - progress) * 115 - 15}% -30% -5%)`,
          }}
        >
          {text}
        </span>
        {showPencil ? (
          <div
            style={{
              position: "absolute",
              left: `${progress * 100}%`,
              top: "72%",
              opacity: pencilOpacity,
            }}
          >
            <Pencil lifted={bob + lift} />
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---------- Checkbox with tick ----------

const CheckBox: React.FC<{ readonly tickAt: number }> = ({ tickAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [tickAt, tickAt + 0.35 * fps], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const pop = interpolate(
    frame,
    [tickAt, tickAt + 0.15 * fps, tickAt + 0.35 * fps],
    [1, 1.25, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <svg width={68} height={68} viewBox="0 0 64 64" style={{ scale: pop, flexShrink: 0, marginBottom: 26 }}>
      <rect
        x={6}
        y={6}
        width={52}
        height={52}
        rx={8}
        fill="none"
        stroke={INK}
        strokeWidth={5}
      />
      <path
        d="M14 34 L28 48 L54 12"
        fill="none"
        stroke="#d62839"
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={draw}
      />
    </svg>
  );
};

// ---------- Wish item ----------

const WishItem: React.FC<{ readonly text: string }> = ({ text }) => {
  const { fps } = useVideoConfig();
  const writeDuration = Math.round(1.1 * fps);
  return (
    <WrittenLine
      text={text}
      writeDuration={writeDuration}
      fontSize={80}
      fontFamily={handwriting}
      color={INK}
      showPencil
      prefix={<CheckBox tickAt={writeDuration + 4} />}
    />
  );
};

// ---------- Paper ----------

const Paper: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Interactive.Div
      name="Paper"
      style={{
        position: "absolute",
        left: 55,
        right: 55,
        top: 240,
        bottom: 240,
        backgroundColor: "#fffaf0",
        borderRadius: 18,
        boxShadow: "0 40px 80px rgba(0,0,0,0.35)",
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${LINE_HEIGHT - 3}px, #b9d4ee ${LINE_HEIGHT - 3}px, #b9d4ee ${LINE_HEIGHT}px)`,
        backgroundPosition: `0px 38px`,
        padding: "60px 40px 60px 125px",
        overflow: "hidden",
        translate: `0px ${interpolate(frame, [0, 0.9 * fps], [1700, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 14 }),
        })}px`,
        rotate: `${interpolate(frame, [0, 0.9 * fps], [12, -2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 14 }),
        })}deg`,
      }}
    >
      {/* margin line */}
      <div
        style={{
          position: "absolute",
          left: 100,
          top: 0,
          bottom: 0,
          width: 4,
          backgroundColor: "#f08a8a",
        }}
      />
      {children}
    </Interactive.Div>
  );
};

// ---------- Ending sticker ----------

const Sticker: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Interactive.Div
      name="Sticker"
      style={{
        position: "absolute",
        right: 70,
        bottom: 150,
        width: 340,
        height: 340,
        borderRadius: "50%",
        backgroundColor: "#d62839",
        border: "10px dashed #ffd966",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        fontFamily: titleFont,
        fontWeight: 700,
        fontSize: 64,
        lineHeight: 1.05,
        color: "white",
        boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
        scale: interpolate(frame, [0, 0.6 * fps], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 9 }),
          output: "perceptual-scale",
        }),
        rotate: `${interpolate(frame, [0, 0.6 * fps], [-40, 12], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.spring({ damping: 9 }),
        })}deg`,
      }}
    >
      ¡Querido
      <br />
      Santa!
    </Interactive.Div>
  );
};

// ---------- Main composition ----------

export const ChristmasWishlist: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 30%, #1f7a4d 0%, #0f4d2f 55%, #082b1b 100%)",
      }}
    >
      <Snow />
      <Paper>
        <Sequence name="Title" from={Math.round(0.8 * fps)} layout="none">
          <WrittenLine
            text="Mi Wishlist 🎄"
            writeDuration={Math.round(1.4 * fps)}
            fontSize={120}
            fontFamily={titleFont}
            color="#d62839"
            showPencil
          />
        </Sequence>
                <Sequence name="Wish 1" from={Math.round(2.6 * fps)} layout="none">
          <WishItem text="Unos audífonos nuevos" />
        </Sequence>
        <Sequence name="Wish 2" from={Math.round(4.1 * fps)} layout="none">
          <WishItem text="Un viaje a la playa" />
        </Sequence>
        <Sequence name="Wish 3" from={Math.round(5.6 * fps)} layout="none">
          <WishItem text="Un suéter navideño" />
        </Sequence>
        <Sequence name="Wish 4" from={Math.round(7.1 * fps)} layout="none">
          <WishItem text="Muchos libros" />
        </Sequence>
        <Sequence name="Wish 5" from={Math.round(8.6 * fps)} layout="none">
          <WishItem text="¡Tiempo con mi familia!" />
        </Sequence>
      </Paper>
      <Sequence name="Sticker" from={Math.round(10.4 * fps)} layout="none">
        <Sticker />
      </Sequence>
    </AbsoluteFill>
  );
};

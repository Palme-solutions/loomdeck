export default function FondoAtardecer() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-0">
      <div
        className="absolute -top-24 -right-20 w-[620px] h-[620px] rounded-full blur-[95px] opacity-85"
        style={{
          background:
            'radial-gradient(circle, #c4b5fd 0%, #f0abfc 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute -bottom-28 -left-20 w-[580px] h-[580px] rounded-full blur-[95px] opacity-85"
        style={{
          background:
            'radial-gradient(circle, #7dd3fc 0%, #a5b4fc 52%, transparent 76%)',
        }}
      />
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[380px] rounded-full blur-[110px] opacity-55"
        style={{
          background:
            'radial-gradient(circle, #fda4af 0%, #fde68a 58%, transparent 80%)',
        }}
      />
    </div>
  );
}
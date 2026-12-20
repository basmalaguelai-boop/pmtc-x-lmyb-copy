// Reliure Goodnotes : anneaux fins horizontaux qui traversent la pliure, avec perforations de part et d'autre.
const POSITIONS = ["16%", "38%", "62%", "84%"];

export default function BinderRings() {
  return (
    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-16 pointer-events-none z-20">
      {POSITIONS.map((top) => (
        <div key={top} className="absolute left-0 right-0" style={{ top }}>
          {/* Perforations */}
          <span className="absolute left-1 -top-[3px] w-2 h-2 rounded-full" style={{ background: "#e9dfd2", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.25)" }} />
          <span className="absolute right-1 -top-[3px] w-2 h-2 rounded-full" style={{ background: "#e9dfd2", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.25)" }} />
          {/* Anneau */}
          <span
            className="absolute left-2 right-2 -top-[4px] h-[9px] rounded-full"
            style={{
              background: "linear-gradient(to bottom, #fdfdfd 0%, #d6d9de 35%, #a7adb6 60%, #e7e9ec 100%)",
              boxShadow: "0 2px 3px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.9)",
            }}
          />
        </div>
      ))}
    </div>
  );
}
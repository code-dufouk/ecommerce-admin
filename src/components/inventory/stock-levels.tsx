interface StockLevelsProps {
  onHand: number;
  held: number;
  available: number;
  lowStock: boolean;
}

export function StockLevels({ onHand, held, available, lowStock }: StockLevelsProps) {
  return (
    <div>
      <div className="stats-strip" style={{ marginBottom: 0 }}>
        <div className="stats-strip-item">
          <div className="stats-strip-label">Available</div>
          <div className="stats-strip-val">{available}</div>
        </div>
        <div className="stats-strip-item">
          <div className="stats-strip-label">On Hand</div>
          <div className="stats-strip-val">
            {onHand}
            {held > 0 && (
              <span style={{ fontSize: 13, color: "var(--text-muted)", marginLeft: 6 }}>
                · {held} held
              </span>
            )}
          </div>
        </div>
      </div>
      {lowStock && (
        <div
          className="pill pill-out_of_stock"
          style={{ marginTop: 10 }}
        >
          Low stock
        </div>
      )}
    </div>
  );
}

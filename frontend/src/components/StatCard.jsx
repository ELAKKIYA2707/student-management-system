
function StatCard({ title, value, change, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={23} />
      </div>

      <p className="stat-title">{title}</p>
      <h2>{value}</h2>
      <p className="stat-change">{change}</p>
    </div>
  );
}

export default StatCard;

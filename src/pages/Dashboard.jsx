import React, { useEffect, useState } from "react";
import api from "../services/api";
import "../styles/dashboard.scss";

const PROFILE_OWNER_ID = 1;

export default function Dashboard() {
  const [views, setViews] = useState([]);
  const [activities, setActivities] = useState([]);

  const loadViews = () => {
    api
      .get("/dashboard/views", { params: { user_id: PROFILE_OWNER_ID, limit: 10 } })
      .then((res) => setViews(res.data))
      .catch(console.error);
  };

  const loadActivities = () => {
    api
      .get("/dashboard/activities", { params: { user_id: PROFILE_OWNER_ID, limit: 10 } })
      .then((res) => setActivities(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    loadViews();
    loadActivities();
  }, []);

  const formatLocation = (view) => {
    if (view.city && view.country) {
      return `${view.city}, ${view.country}`;
    }
    if (view.region && view.country) {
      return `${view.region}, ${view.country}`;
    }
    return "Unknown location";
  };

  const formatViewMessage = (view) => {
    const ip = view.ip_address || "Unknown IP";
    const locationText = formatLocation(view);
    return `${view.viewer_name} (${ip}) viewed your profile (${locationText})`;
  };

  return (
    <section className="dashboard-page">
      <header className="dashboard-page__header">
        <div>
          <p className="eyebrow">Analytics Overview</p>
          <h1>Profile dashboard</h1>
          <p className="subtitle">Live insights powered by FastAPI + PostgreSQL.</p>
        </div>

        <button className="ghost-btn" disabled>
          Export snapshot
        </button>
      </header>

      <div className="dashboard-page__grid">
        <section className="dashboard-card">
          <h2>Recent profile views</h2>
          <ul className="list timeline">
            {views.length === 0 ? (
              <p>No recent views.</p>
            ) : (
              views.map((view) => (
                <li key={view.id}>
                  <span>{formatViewMessage(view)}</span>
                  <time>{new Date(view.created_at).toLocaleString()}</time>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="dashboard-card">
          <h2>Recent likes & comments</h2>
          <ul className="list activities">
            {activities.length === 0 ? (
              <p>No recent activity.</p>
            ) : (
              activities.map((activity) => (
                <li key={`${activity.activity_type}-${activity.activity_id}`}>
                  <span>{activity.message}</span>
                  <time>{new Date(activity.created_at).toLocaleString()}</time>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </section>
  );
}

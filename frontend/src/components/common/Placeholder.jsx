import React from "react";

const Placeholder = ({ title = "Coming soon" }) => (
  <div className="placeholder-view">
    <div className="placeholder-orb" />
    <p className="placeholder-kicker">GitHubX module</p>
    <h2>{title}</h2>
    <p>
      This workspace is connected and ready. The experience is styled as a
      production module while the feature surface is expanded.
    </p>
  </div>
);

export default Placeholder;

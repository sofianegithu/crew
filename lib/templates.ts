// Starter project templates: prefill the new-project form with a proven
// structure for the three most common event types an agency runs.
export interface ProjectTemplate {
  key: string;
  label: string;
  eventType: string;
  brief: string;
}

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    key: "corporate-gala",
    label: "Corporate gala",
    eventType: "gala",
    brief: [
      "Client: ",
      "Occasion: annual gala / awards night",
      "Guests: ",
      "Date & city: ",
      "Venue status: (shortlist / booked)",
      "Budget band: ",
      "Must-haves: stage & awards moment, sit-down dinner, entertainment, branding",
      "Watch-outs: ",
    ].join("\n"),
  },
  {
    key: "conference",
    label: "Conference",
    eventType: "conference",
    brief: [
      "Client: ",
      "Conference theme: ",
      "Attendees: ",
      "Date & city: ",
      "Venue status: (shortlist / booked)",
      "Budget band: ",
      "Must-haves: keynote stage, breakout rooms, registration flow, AV & streaming, catering",
      "Watch-outs: ",
    ].join("\n"),
  },
  {
    key: "product-launch",
    label: "Product launch",
    eventType: "product_launch",
    brief: [
      "Client: ",
      "Product: ",
      "Guests & press: ",
      "Date & city: ",
      "Venue status: (shortlist / booked)",
      "Budget band: ",
      "Must-haves: reveal moment, demo / experience zone, media wall, influencer & press list",
      "Watch-outs: ",
    ].join("\n"),
  },
];

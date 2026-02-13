
# Blueprint: AI Job Match Application

## Overview

This document outlines the plan, design, and features of an interactive web application that helps job seekers match their profiles to available jobs. The application will determine the percentage of match to an identified job role and suggest improvements to the user's resume to enhance their profile.

## Current Style, Design, and Features

*   **Modern Landing Page:**
    *   **Hero Section:** A full-width hero section with a strong headline and call-to-action.
    *   **Features Section:** A dedicated area that highlights the core functionalities.
*   **Professional Upload Interface:**
    *   **Drag-and-Drop Zone:** An interactive area for easy resume uploading.
*   **Clean Job Match Display:**
    *   **Card-Based Layout:** Each job listing is presented as a self-contained card for clarity.
    *   **Visual Match Percentage:** A circular progress bar visually represents the match score, making it easy to grasp at a glance.
    *   **Actionable Buttons:** Each card includes a button to view the original job posting.
    *   **Clear Resume Suggestions:** AI-powered suggestions for resume improvement are displayed in a clean, bulleted list.
*   **Automated and Custom Job Search:** Supports both default and user-defined job searches.
*   **Live Job Data:** Fetches live job listings from the JSearch API.
*   **Multi-Format Resume Parsing:** Reads `.txt`, `.pdf`, and `.docx` files.
*   **Web Components:** Uses a `<job-listing>` custom element for a modular and maintainable result display.
*   **Modern & Responsive Design:** A professional design that works on both mobile and web.

## Plan for Current Request

The user wants to redesign the job match results page for a cleaner display.

1.  **Update Blueprint:** Document the new design for the job match display.
2.  **Redesign `<job-listing>` Component (`main.js`):**
    *   Modify the `innerHTML` of the `JobListing` web component to use a new card structure.
    *   Incorporate a circular progress bar for the `matchPercentage`.
    *   Add a "View Job" button.
    *   Restructure the display of resume suggestions.
3.  **Update Component CSS (`main.js`):**
    *   Add new styles within the component's shadow DOM to style the card layout, circular progress bar, button, and suggestion list.

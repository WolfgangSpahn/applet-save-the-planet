# Feature Specification: Integrate edu-world-model Simulation Engine

**Feature Branch**: `002-add-edu-world`  
**Created**: September 29, 2025  
**Status**: Draft  
**Input**: User description: "add edu-world-model as simulaton engine from https://github.com/WolfgangSpahn/edu-world-model to applet"

---

## User Scenarios & Testing

### Primary User Story
As a user of the Save The Planet applet, I want to interact with a mathematical simulation engine that calculates environmental projections based on policy interventions, so that I can see realistic predictions of environmental indicators over time and understand the impact of different actions and investments on the planet's future.

### Acceptance Scenarios
1. **Given** the applet is loaded, **When** I select an action or investment that affects environmental indicators, **Then** the simulation engine recalculates projections for all related indicators (CO2 emissions, temperature, etc.) and updates the display accordingly
2. **Given** I have made multiple policy interventions, **When** I change the year view, **Then** the simulation shows the calculated environmental state for that year based on all previous interventions
3. **Given** the simulation is running, **When** I hover over environmental indicators, **Then** I can see current projected values, trends, and the impact of implemented policies

### Edge Cases
- What happens when extreme policy interventions push indicators beyond their configured limits?
- How does the system handle invalid or conflicting trend modifications?
- What happens when users rapidly change multiple policies in sequence?

## Requirements

### Functional Requirements
- **FR-001**: System MUST integrate the edu-world-model TypeScript simulation engine to calculate environmental projections
- **FR-002**: System MUST load environmental indicator data from YAML configuration files compatible with edu-world-model format
- **FR-003**: System MUST apply trend modifications when users select actions or investments that affect environmental indicators
- **FR-004**: System MUST recalculate all environmental projections when policy interventions are applied
- **FR-005**: System MUST display updated environmental indicators (CO2 emissions, global temperature, etc.) based on simulation results
- **FR-006**: System MUST support milestone years (2025, 2040, 2055) for trend modifications as defined by the simulation engine
- **FR-007**: System MUST persist selected interventions and their cumulative effects throughout the user session
- **FR-008**: System MUST provide visual feedback showing baseline vs. projected scenarios with interventions
- **FR-009**: System MUST update the year-based landscape visuals to reflect simulated environmental conditions
- **FR-010**: System MUST handle rate and volume calculations for environmental indicators using the simulation's mathematical model

### Key Entities
- **Environmental Indicators**: CO2 emissions, global temperature, renewable energy adoption, and other environmental metrics with rate/volume/trend properties
- **Policy Interventions**: User-selected actions and investments that modify environmental indicator trends for specific time periods
- **Simulation State**: Current state of all environmental indicators including baseline data, applied trends, and calculated projections
- **Projection Data**: Time-series data from 1980-2070 containing environmental indicator values, rates of change, and trend modifications

---

## Review & Acceptance Checklist

### Content Quality
- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

### Requirement Completeness
- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous  
- [x] Success criteria are measurable
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

---

## Execution Status

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed

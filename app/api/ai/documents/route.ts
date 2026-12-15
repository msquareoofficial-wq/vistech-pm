// Powered By Vistech Force
import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import type { DocType } from "@prisma/client";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const DOC_PROMPTS: Record<DocType, (p: ProjectContext) => string> = {
  project_charter: (p) => `Create a professional Project Charter for the following project.

Project: ${p.name}
Client: ${p.client}
Type: ${p.type}
Description: ${p.description}
Estimated Hours: ${p.hours}h over ${p.weeks} weeks
Budget: PKR ${p.budgetPKR} / USD ${p.budgetUSD}
Tech Stack: ${p.tech}
Deadline: ${p.deadline}

Write a complete Project Charter with these sections:
1. Project Overview
2. Business Objectives
3. Project Scope (In-Scope / Out-of-Scope)
4. Deliverables
5. Project Timeline & Milestones
6. Team Roles & Responsibilities
7. Budget Summary
8. Risks & Assumptions
9. Approval & Sign-off

Use professional language. Format with clear headers and bullet points.`,

  brd: (p) => `Write a detailed Business Requirements Document (BRD) for:

Project: ${p.name}
Client: ${p.client}
Description: ${p.description}
Proposal: ${p.proposal}

Sections:
1. Executive Summary
2. Business Background & Problem Statement
3. Business Objectives
4. Stakeholders
5. Business Requirements (functional, numbered)
6. Non-Functional Requirements
7. Business Rules & Constraints
8. Assumptions & Dependencies
9. Glossary`,

  srs: (p) => `Write a Software Requirements Specification (SRS) for:

Project: ${p.name}
Type: ${p.type}
Tech Stack: ${p.tech}
Description: ${p.description}
Proposal: ${p.proposal}

Sections:
1. Introduction (Purpose, Scope, Definitions)
2. Overall Description (Product Perspective, Functions, Constraints)
3. Functional Requirements (numbered, with priority: High/Med/Low)
4. Non-Functional Requirements (Performance, Security, Scalability, Usability)
5. System Interfaces
6. Data Requirements
7. Security Requirements
8. Constraints & Limitations`,

  frd: (p) => `Write a Functional Requirements Document (FRD) for:

Project: ${p.name}
Type: ${p.type}
Description: ${p.description}
Proposal: ${p.proposal}

Sections:
1. Introduction
2. User Roles & Personas
3. Use Cases (for each major feature)
4. Functional Requirements (FR-001, FR-002... format)
5. User Stories (As a [role] I want [feature] so that [benefit])
6. Business Logic & Rules
7. Error Handling Requirements
8. Reporting Requirements`,

  tsd: (p) => `Write a Technical Specification Document (TSD) for:

Project: ${p.name}
Type: ${p.type}
Tech Stack: ${p.tech}
Estimated Hours: ${p.hours}h

Sections:
1. Technical Overview
2. Architecture Diagram (described in text)
3. Technology Stack (with justifications)
4. System Components
5. API Design Principles
6. Database Architecture
7. Authentication & Authorization
8. Third-Party Integrations
9. Performance Requirements
10. Security Implementation
11. Deployment Architecture`,

  sdd: (p) => `Write a System Design Document (SDD) for:

Project: ${p.name}
Type: ${p.type}
Tech Stack: ${p.tech}

Sections:
1. System Overview
2. High-Level Design
3. Component Design
4. Database Design (schema overview)
5. Interface Design
6. Data Flow
7. Security Design
8. Error Handling Strategy
9. Logging & Monitoring
10. Scalability Considerations`,

  ddd: (p) => `Write a Database Design Document (DDD) for:

Project: ${p.name}
Type: ${p.type}
Description: ${p.description}

Sections:
1. Database Overview
2. Database Technology Choice & Justification
3. Entity-Relationship Overview
4. Table Definitions (for each major entity: columns, types, constraints, indexes)
5. Relationships & Foreign Keys
6. Stored Procedures / Functions (if any)
7. Data Migration Strategy
8. Backup & Recovery Plan
9. Performance Optimization (indexes, query tips)`,

  api_docs: (p) => `Write comprehensive API Documentation for:

Project: ${p.name}
Type: ${p.type}
Tech Stack: ${p.tech}

Sections:
1. API Overview & Base URL
2. Authentication (JWT / API Key)
3. Response Format & Error Codes
4. Endpoints (for each major module: method, path, request body, response, example)
5. Rate Limiting
6. Versioning Strategy
7. Webhooks (if applicable)
8. SDK Usage Examples`,

  wireframe_spec: (p) => `Write a Wireframe Specification Document for:

Project: ${p.name}
Type: ${p.type}
Description: ${p.description}

Sections:
1. Overview & Design Goals
2. Screen Inventory (list all screens/pages)
3. Screen Specifications (for each screen: purpose, elements, interactions, notes)
4. Navigation Flow
5. Responsive Design Considerations
6. Component Library Notes
7. Interaction Patterns`,

  ui_ux_brief: (p) => `Write a UI/UX Design Brief for:

Project: ${p.name}
Client: ${p.client}
Type: ${p.type}
Description: ${p.description}

Sections:
1. Design Objectives
2. Target Audience & User Personas
3. Brand Guidelines (colors, fonts, tone)
4. Design Principles
5. UX Requirements
6. Accessibility Requirements (WCAG)
7. Device & Browser Support
8. Design Deliverables
9. Design Review Process`,

  test_plan: (p) => `Write a comprehensive Test Plan for:

Project: ${p.name}
Type: ${p.type}
Tech Stack: ${p.tech}

Sections:
1. Test Plan Overview
2. Test Objectives
3. Scope (In-scope / Out-of-scope)
4. Test Types (Unit, Integration, E2E, Performance, Security)
5. Test Environment Setup
6. Test Tools & Frameworks
7. Test Schedule & Milestones
8. Entry & Exit Criteria
9. Defect Management Process
10. Roles & Responsibilities`,

  test_cases: (p) => `Write detailed Test Cases for:

Project: ${p.name}
Type: ${p.type}
Description: ${p.description}

Format each test case as:
TC-001: [Module] - [Feature]
- Pre-conditions:
- Test Steps:
- Expected Result:
- Priority: High/Medium/Low

Include test cases for:
1. Authentication (login, register, logout, session)
2. Core features (based on project description)
3. API endpoints
4. UI/UX validation
5. Error handling
6. Edge cases
7. Security tests
8. Performance tests

Write at least 20 test cases.`,

  uat_plan: (p) => `Write a User Acceptance Testing (UAT) Plan for:

Project: ${p.name}
Client: ${p.client}
Type: ${p.type}

Sections:
1. UAT Overview & Goals
2. UAT Scope
3. UAT Team & Roles
4. UAT Environment
5. UAT Schedule
6. UAT Test Scenarios (business-language scenarios)
7. Acceptance Criteria
8. Defect Classification
9. Sign-off Process
10. UAT Completion Checklist`,

  deployment_plan: (p) => `Write a Deployment & Release Plan for:

Project: ${p.name}
Type: ${p.type}
Tech Stack: ${p.tech}

Sections:
1. Deployment Overview
2. Infrastructure Requirements
3. Pre-Deployment Checklist
4. Deployment Steps (step-by-step)
5. Database Migration Steps
6. Environment Configuration (Dev/Staging/Production)
7. CI/CD Pipeline
8. Rollback Plan
9. Post-Deployment Verification
10. Monitoring & Alerting Setup
11. Go-Live Checklist`,

  closure_report: (p) => `Write a Project Closure Report for:

Project: ${p.name}
Client: ${p.client}
Type: ${p.type}
Estimated Hours: ${p.hours}h

Sections:
1. Project Summary
2. Objectives Achievement
3. Deliverables Summary
4. Timeline vs Actual
5. Budget vs Actual
6. Team Performance
7. Issues & Resolutions
8. Lessons Learned
9. Client Feedback Summary
10. Post-Project Support Plan
11. Final Sign-off`,
};

interface ProjectContext {
  name: string;
  client: string;
  type: string;
  description: string;
  proposal: string;
  hours: number;
  weeks: number;
  budgetPKR: number;
  budgetUSD: number;
  tech: string;
  deadline: string;
}

const DOC_TITLES: Record<DocType, string> = {
  project_charter: "Project Charter",
  brd: "Business Requirements Document (BRD)",
  srs: "Software Requirements Specification (SRS)",
  frd: "Functional Requirements Document (FRD)",
  tsd: "Technical Specification Document (TSD)",
  sdd: "System Design Document (SDD)",
  ddd: "Database Design Document (DDD)",
  api_docs: "API Documentation",
  wireframe_spec: "Wireframe Specification",
  ui_ux_brief: "UI/UX Design Brief",
  test_plan: "Test Plan",
  test_cases: "Test Cases",
  uat_plan: "UAT Plan",
  deployment_plan: "Deployment Plan",
  closure_report: "Project Closure Report",
};

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { project_id, doc_type } = await req.json();

  const project = await prisma.project.findUnique({
    where: { id: project_id },
    include: { estimates: { take: 1, orderBy: { created_at: "desc" } } },
  });

  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const estimate = project.estimates[0];
  const ctx: ProjectContext = {
    name: project.name,
    client: project.client_name,
    type: project.project_type || "web application",
    description: project.description || project.name,
    proposal: project.proposal_text || project.description || project.name,
    hours: estimate?.total_hours || 0,
    weeks: estimate?.timeline_weeks || 0,
    budgetPKR: project.budget_pkr,
    budgetUSD: project.budget_usd,
    tech: (project.tech_stack || []).join(", ") || "Next.js, Node.js, PostgreSQL",
    deadline: project.deadline ? new Date(project.deadline).toLocaleDateString() : "TBD",
  };

  const promptFn = DOC_PROMPTS[doc_type as DocType];
  if (!promptFn) return NextResponse.json({ error: "Invalid doc type" }, { status: 400 });

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 4000,
      messages: [
        {
          role: "user",
          content: promptFn(ctx),
        },
      ],
    });

    const content = message.content[0].type === "text" ? message.content[0].text : "";

    // Upsert (update if exists, create if not)
    const existing = await prisma.document.findFirst({
      where: { project_id, doc_type: doc_type as DocType },
    });

    let doc;
    if (existing) {
      doc = await prisma.document.update({
        where: { id: existing.id },
        data: { content, version: existing.version + 1, generated_by_ai: true },
      });
    } else {
      doc = await prisma.document.create({
        data: {
          project_id,
          doc_type: doc_type as DocType,
          title: `${DOC_TITLES[doc_type as DocType]} — ${project.name}`,
          content,
          generated_by_ai: true,
        },
      });
    }

    return NextResponse.json(doc, { status: 201 });
  } catch (err) {
    console.error("Document generation error:", err);
    return NextResponse.json({ error: "AI generation failed" }, { status: 500 });
  }
}

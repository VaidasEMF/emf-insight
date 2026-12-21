// =====================
// 🔥 APP MODE
// =====================

window.AppMode = {

    current: "home"
};

window.WorkspaceAccess = {
    mode: null
};

// =====================
// 🔥 HELPERS
// =====================

function isHomeMode() {

    return (
        window.AppMode.current
        ===
        "home"
    );
}

function isBusinessMode() {

    return (
        window.AppMode.current
        ===
        "business"
    );
}

function showWorkspaceAccessScreen(type) {

    const screen =
        document.getElementById("workspaceAccessScreen");

    const eyebrow =
        document.getElementById("workspaceAccessEyebrow");

    const title =
        document.getElementById("workspaceAccessTitle");

    const text =
        document.getElementById("workspaceAccessText");

    const features =
        document.getElementById("workspaceAccessFeatures");

    const primary =
        document.getElementById("workspaceAccessPrimary");

    const secondary =
        document.getElementById("workspaceAccessSecondary");

    if (
        !screen ||
        !eyebrow ||
        !title ||
        !text ||
        !features ||
        !primary ||
        !secondary
    ) {
        return;
    }

    /*
     * ==========================================
     * HOME USER → BUSINESS
     * ==========================================
     */

    if (type === "business_demo") {

        window.WorkspaceAccess.mode =
            "business_demo";

        eyebrow.textContent =
            "BUSINESS SURVEY";

        eyebrow.style.color =
            "#2563eb";

        title.textContent =
            "Explore Professional EMF Assessment";

        text.textContent =
            "See how EMF Insight is used by professionals to assess buildings, work with measurements, analyze exposure and create professional reports.";

        features.innerHTML = `
            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#eff6ff;
                color:#1e3a8a;
                font-size:12px;
                font-weight:650;
            ">
                🏢 Professional assessment workflow
            </div>

            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#eff6ff;
                color:#1e3a8a;
                font-size:12px;
                font-weight:650;
            ">
                📐 Floors, rooms & zones
            </div>

            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#eff6ff;
                color:#1e3a8a;
                font-size:12px;
                font-weight:650;
            ">
                📡 Professional measurements
            </div>

            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#eff6ff;
                color:#1e3a8a;
                font-size:12px;
                font-weight:650;
            ">
                📊 Heatmaps & professional reports
            </div>
        `;

        primary.textContent =
            "Become a Professional";

        primary.style.background =
            "#2563eb";

        primary.onclick =
            function () {

                window.location.href =
                    "dashboard.html#billing";
            };

        secondary.textContent =
            "Continue exploring";

        secondary.onclick =
            function () {

                hideWorkspaceAccessScreen();
            };

        screen.style.display =
            "flex";

        return;
    }

    /*
     * ==========================================
     * PROFESSIONAL → HOME
     * ==========================================
     */

    if (type === "home_demo") {

        window.WorkspaceAccess.mode =
            "home_demo";

        eyebrow.textContent =
            "HOME WELLNESS";

        eyebrow.style.color =
            "#15803d";

        title.textContent =
            "Explore Home Wellness";

        text.textContent =
            "See how EMF Insight helps people understand their home environment, identify EMF sources and build a Property Health Record.";

        features.innerHTML = `
            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#ecfdf5;
                color:#166534;
                font-size:12px;
                font-weight:650;
            ">
                🏠 Property Health Record
            </div>

            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#ecfdf5;
                color:#166534;
                font-size:12px;
                font-weight:650;
            ">
                🌿 Lifestyle Areas
            </div>

            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#ecfdf5;
                color:#166534;
                font-size:12px;
                font-weight:650;
            ">
                📡 EMF Sources
            </div>

            <div style="
                padding:12px 14px;
                border-radius:10px;
                background:#ecfdf5;
                color:#166534;
                font-size:12px;
                font-weight:650;
            ">
                💡 Property Insights
            </div>
        `;

        primary.textContent =
            "Create My Home Property";

        primary.style.background =
            "#16a34a";

        primary.onclick =
            function () {

                hideWorkspaceAccessScreen();

                localStorage.removeItem(
                    "workspaceAccessMode"
                );

                if (
                    typeof window.createProject ===
                    "function"
                ) {
                    window.createProject();
                }
            };

        secondary.textContent =
            "Continue exploring";

        secondary.onclick =
            function () {

                hideWorkspaceAccessScreen();
            };

        screen.style.display =
            "flex";

        return;
    }
}


function hideWorkspaceAccessScreen() {

    const screen =
        document.getElementById(
            "workspaceAccessScreen"
        );

    if (screen) {
        screen.style.display =
            "none";
    }

    window.WorkspaceAccess.mode =
        null;
}

// =====================================================
// 🔥 SET APP MODE
// =====================================================
//
// IMPORTANT:
//
// AppMode.current
//     = UI / workspace mode
//
// AppState.project
//     = currently opened real project
//
// Changing Home ↔ Business MUST NOT change
// AppState.project.
//
// Project lifecycle is handled separately by:
//
//     createProject()
//     loadProject()
//     openProject()
//
// =====================================================
// 🔥 SET APP MODE
// =====================================================

async function setAppMode(
    mode,
    options = {}
) {


    console.log("DEBUG setAppMode START", mode, options);
    console.trace("DEBUG setAppMode CALL STACK");

    // Preserve original Business Toggles DOM position
    function preserveBusinessTogglesPosition() {
        if (window.businessTogglesOriginalPosition) return;

        const toggles =
            document.getElementById("businessProjectToggles");

        if (toggles?.parentNode) {
            window.businessTogglesOriginalPosition = {
                parent: toggles.parentNode,
                nextSibling: toggles.nextSibling
            };
        }
    }

    preserveBusinessTogglesPosition();
    const experience =
        resolveWorkspaceExperience(mode, options);


    AppState.workspaceExperience =
        experience;

    window.EMFWorkspaceExperience =
        experience;

    // ==================================================
    // VALIDATE
    // ==================================================

    if (
        mode !== "home" &&
        mode !== "business"
    ) {

        console.error(
            "❌ INVALID APP MODE:",
            mode
        );

        return;
    }

    const assessmentContext = (() => {
        try {
            return JSON.parse(
                sessionStorage.getItem("professionalAssessmentContext") || "null"
            );
        } catch (error) {
            return null;
        }
    })();

    const assessmentCanvasProjectId =
        window.professionalAssessmentCanvasProject?.project_id ??
        window.professionalAssessmentCanvasProject?.projectId ??
        null;

    const isProfessionalAssessment =
        mode === "business" &&
        sessionStorage.getItem("requestedWorkspace") ===
        "professional-assessment" &&
        !!assessmentContext &&
        assessmentContext.assessmentId != null &&
        assessmentCanvasProjectId != null &&
        String(
            window.professionalAssessmentCanvasProject?.assessmentDatabaseId ??
            window.professionalAssessmentCanvasProject?.assessmentId ??
            ""
        ) === String(assessmentContext.assessmentId);

    // ==================================================
    // PREVIOUS STATE
    // ==================================================

    const previousMode =
        window.AppMode?.current ||
        null;

    const wasHomeDemo =
        previousMode === "home" &&
        (
            window.EMFHomeDemo === true ||
            (
                window.EMFWorkspaceExperience?.mode === "demo" &&
                window.EMFWorkspaceExperience?.demoType === "home"
            )
        );

    const leavingHomeDemo = wasHomeDemo;

    const previousProject =
        AppState.project ||
        null;

    const previousProjectId =
        previousProject
            ?.project_id ??
        previousProject
            ?.id ??
        null;


    console.error(
        "🔥 MODE SWITCH START",
        {
            previousMode,
            targetMode: mode,
            previousProjectId,
            homeProjectId:
                null,
        }
    );


    // ========================
    // SAVE PREVIOUS BUSINESS PROJECT ID
    // ========================

    if (
        previousProjectId &&
        previousMode === "business" &&
        previousProject?.isDemo !== true &&
        previousProjectId !== "demo-business-assessment"
    ) {
        localStorage.setItem(
            "business_project_id",
            String(previousProjectId)
        );
    }


    // ==================================================

    // SET MODE
    // ==================================================
    window.AppMode.current = mode;

    // Always close Professional Settings when switching workspace mode.
    const professionalSettings =
        document.getElementById("professionalSettings");

    if (professionalSettings) {
        professionalSettings.style.display = "none";
    }

    // UPDATE CURRENT WORKSPACE LABEL
    const currentModeElement =
        document.getElementById("workspaceCurrentMode");

    if (currentModeElement) {
        currentModeElement.textContent =
            mode === "home"
                ? "Home Wellness"
                : mode === "business"
                    ? "Business Survey"
                    : "Checking…";
    }

    const dashboardButton =
        document.getElementById("btnOpenMyWellnessDashboard");

    if (dashboardButton) {
        const experience =
            window.AppState?.workspaceExperience;

        const isHomeDemo =
            experience?.mode === "demo" &&
            experience?.demoType === "home";

        const shouldShow =
            mode === "home" && !isHomeDemo;

        dashboardButton.style.setProperty(
            "display",
            shouldShow ? "flex" : "none",
            "important"
        );
    }


    // ==================================================
    // HOME — EXPORT DATA NOT AVAILABLE
    // ==================================================

    const businessExportDataButton =
        document.getElementById(
            "businessExportDataButton"
        );

    if (businessExportDataButton) {
        businessExportDataButton.style.display =
            mode === "home"
                ? "none"
                : "";
    }
    // ==================================================
    // BUSINESS — CLEAR HOME DEMO RUNTIME STATE
    // ==================================================

    if (mode === "business") {

        window.EMFHomeDemo = false;

        document.body.classList.remove(
            "home-demo-active"
        );

        const homeDemoWorkspace =
            document.getElementById("homeDemoWorkspace");

        if (homeDemoWorkspace) {
            homeDemoWorkspace.style.display = "none";
        }

        window.WorkspaceAccess =
            window.WorkspaceAccess || {};

        window.WorkspaceAccess.mode = "business";

        if (
            AppState.project?.project_id ===
            "demo-home-property"
        ) {
            AppState.project = null;
            window.project = null;
        }
    }

    // HIDE BUSINESS DEMO WHEN LEAVING DEMO EXPERIENCE

    if (
        (
            mode === "home" ||
            (
                mode === "business" &&
                experience.mode === "real"
            )
        ) &&
        typeof window.hideBusinessDemoWorkspace === "function"
    ) {
        window.hideBusinessDemoWorkspace();
    }
    // ==================================================
    // BUSINESS DEMO — EARLY EXIT
    // ==================================================

    if (
        mode === "business" &&
        experience.mode === "demo" &&
        experience.demoType === "business"
    ) {
        console.log(
            "🏢 BUSINESS DEMO MODE — EARLY",
            {
                role:
                    window.EMFProductContext
                        ?.account
                        ?.role,
                experience
            }
        );

        AppState.project = null;
        window.project = null;



        await window.loadBusinessDemoExperience?.();

        const businessItem =
            document.getElementById(
                "workspaceBusinessItem"
            );

        const homeItem =
            document.getElementById(
                "workspaceHomeItem"
            );

        const businessCheck =
            document.getElementById(
                "workspaceBusinessCheck"
            );

        const homeCheck =
            document.getElementById(
                "workspaceHomeCheck"
            );

        if (businessItem) {
            businessItem.classList.add(
                "workspace-menu-item-active"
            );
        }

        if (homeItem) {
            homeItem.classList.remove(
                "workspace-menu-item-active"
            );
        }

        if (businessCheck) {
            businessCheck.style.display =
                "inline-flex";
        }

        if (homeCheck) {
            homeCheck.style.display =
                "none";
        }

        return;
    }

    // ==================================================
    // TARGET BUSINESS PROJECT ID
    // ==================================================
    console.error(
        "🔥 LEAVING HOME DEMO CHECK",
        {
            previousMode,
            leavingHomeDemo,
            homeDemoExperience:
                window.EMFWorkspaceExperience,
            homeDemoFlag:
                window.EMFHomeDemo,
            businessProjectId:
                localStorage.getItem("business_project_id")
        }
    );

    let homeUserId = null;

    try {
        const token =
            localStorage.getItem("token");

        homeUserId =
            token
                ? JSON.parse(
                    atob(
                        token.split(".")[1]
                    )
                ).sub
                : null;

    } catch (e) {
        console.warn(
            "⚠️ Could not resolve user ID for Home project restore",
            e
        );
    }



    let targetProjectId =
        mode === "business"
            ? (
                isProfessionalAssessment ||
                    options.skipProjectRestore ||
                    leavingHomeDemo
                    ? null
                    : localStorage.getItem(
                        "business_project_id"
                    )
            )
            : (
                localStorage.getItem(
                    `home_project_id_${homeUserId}`
                ) ||
                localStorage.getItem(
                    "home_project_id"
                ) ||
                localStorage.getItem(
                    "homeProjectId"
                )
            );


    if (
        mode === "business" &&
        !isProfessionalAssessment &&
        sessionStorage.getItem("business_project_closed") !== "true" &&
        window.EMFProductContext?.account?.role === "professional" &&
        !options.showProjectStart &&
        !options.skipProjectRestore &&
        !leavingHomeDemo &&
        !targetProjectId &&
        typeof window.restoreProfessionalBusinessProject === "function"
    ) {
        console.time("restoreProfessionalBusinessProject");

        targetProjectId =
            await window.restoreProfessionalBusinessProject();
    }

    // ==================================================
    // ACTIVE PROJECT
    // ==================================================

    let activeProject =
        null;


    // ==================================================
    // HOME
    // ==================================================

    if (
        mode === "home" ||
        mode === "business"
    ) {

        // ==================================================
        // HOME
        // ==================================================

        if (
            mode === "home"
        ) {

            // ================================
            // PROFESSIONAL → HOME DEMO
            // ================================

            if (
                experience.mode === "demo" &&
                experience.demoType === "home"
            ) {
                console.log(
                    "🏠 HOME DEMO MODE",
                    {
                        role:
                            window.EMFProductContext
                                ?.account
                                ?.role,
                        experience
                    }
                );

                // IMPORTANT:
                // Demo must never create or load
                // a real Home project.
                AppState.project = null;
                window.project = null;

                currentProjectId = null;
                activeProject = null;

                await window.loadHomeDemoExperience?.();

                const businessItem =
                    document.getElementById(
                        "workspaceBusinessItem"
                    );

                const homeItem =
                    document.getElementById(
                        "workspaceHomeItem"
                    );

                const businessCheck =
                    document.getElementById(
                        "workspaceBusinessCheck"
                    );

                const homeCheck =
                    document.getElementById(
                        "workspaceHomeCheck"
                    );

                if (businessCheck) {
                    businessCheck.style.display =
                        "none";
                }

                if (homeCheck) {
                    homeCheck.style.display =
                        "inline-flex";
                }

                if (businessItem) {
                    businessItem.classList.remove(
                        "workspace-menu-item-active"
                    );
                }

                if (homeItem) {
                    homeItem.classList.add(
                        "workspace-menu-item-active"
                    );
                }

                return;
            }

            // REAL HOME — hide Home Demo
            if (
                mode === "home" &&
                experience.mode === "real"
            ) {
                const homeDemo =
                    document.getElementById("homeDemoWorkspace");

                if (homeDemo) {
                    homeDemo.style.display = "none";
                }

                document.body.classList.remove(
                    "home-demo-active"
                );

                console.log(
                    "🏠 REAL HOME UI — Home Demo hidden"
                );
            }

            // ------------------------------------------------
            // IMPORTANT
            // ------------------------------------------------
            //
            // DO NOT call initializeProjects() here.
            //
            // If AppState.homeProject does not exist,
            // Home simply has NO ACTIVE PROJECT.
            //
            // New Project is responsible for creating one.
            //
            // ------------------------------------------------

            let homeProject =
                AppState.homeProject ||
                null;


            // ------------------------------------------------
            // RESTORE PERSISTED HOME PROJECT
            // ------------------------------------------------

            if (
                !homeProject &&
                targetProjectId
            ) {

                console.error(
                    "🔥 LOADING HOME PROJECT",
                    {
                        projectId:
                            targetProjectId
                    }
                );

                currentProjectId =
                    String(
                        targetProjectId
                    );

                const loaded =
                    await window.loadProject(
                        targetProjectId
                    );

                if (
                    loaded
                ) {

                    homeProject =
                        AppState.homeProject ||
                        null;

                    activeProject =
                        homeProject;

                } else {

                    console.error(
                        "❌ HOME PROJECT LOAD FAILED",
                        {
                            targetProjectId
                        }
                    );
                }
            }


            if (
                homeProject
            ) {

                activeProject =
                    homeProject;


                // --------------------------------------------
                // HOME PROJECT SAFETY
                // --------------------------------------------

                if (
                    !Array.isArray(
                        homeProject.floors
                    )
                ) {

                    homeProject.floors =
                        [];
                }


                homeProject.propertyId =
                    AppState.property?.id ||
                    homeProject.propertyId ||
                    null;


                homeProject.assessmentId =
                    AppState.propertyAssessment
                        ?.id ||
                    homeProject.assessmentId ||
                    null;


                // --------------------------------------------
                // HOME FLOOR
                // --------------------------------------------

                if (
                    homeProject.floors.length > 0
                ) {

                    if (
                        homeProject.currentFloorIndex ===
                        undefined ||
                        homeProject.currentFloorIndex ===
                        null ||
                        homeProject.currentFloorIndex < 0 ||
                        homeProject.currentFloorIndex >=
                        homeProject.floors.length
                    ) {

                        homeProject.currentFloorIndex =
                            0;
                    }
                }


                // --------------------------------------------
                // HOME ACTIVE
                // --------------------------------------------

                AppState.project =
                    homeProject;

                window.project =
                    homeProject;

                currentProjectId =
                    null;


                console.error(
                    "🔥 HOME WORKSPACE ACTIVE",
                    {
                        assessmentId:
                            homeProject
                                ?.assessmentId,

                        floors:
                            homeProject
                                ?.floors
                                ?.length ||
                            0
                    }
                );
            }

            else {

                // --------------------------------------------
                // NO HOME PROJECT
                // --------------------------------------------

                activeProject =
                    null;

                AppState.project =
                    null;

                window.project =
                    null;

                currentProjectId =
                    null;


                console.error(
                    "🔥 HOME HAS NO ACTIVE PROJECT"
                );
            }
        }

        // ==================================================
        // WORKSPACE MENU ACTIVE STATE
        // ==================================================

        const businessItem =
            document.getElementById(
                "workspaceBusinessItem"
            );

        const homeItem =
            document.getElementById(
                "workspaceHomeItem"
            );

        const businessCheck =
            document.getElementById(
                "workspaceBusinessCheck"
            );

        const homeCheck =
            document.getElementById(
                "workspaceHomeCheck"
            );


        const isHome =
            mode === "home";


        if (businessItem) {

            businessItem.classList.toggle(
                "workspace-menu-item-active",
                !isHome
            );
        }


        if (homeItem) {

            homeItem.classList.toggle(
                "workspace-menu-item-active",
                isHome
            );
        }


        if (businessCheck) {
            businessCheck.style.display =
                "none";
        }

        if (homeCheck) {
            homeCheck.style.display =
                "none";
        }

        if (isHome) {
            if (homeCheck) {
                homeCheck.style.display =
                    "inline-flex";
            }
        } else {
            if (businessCheck) {
                businessCheck.style.display =
                    "inline-flex";
            }
        }


        // ==================================================
        // BUSINESS
        // ==================================================

        if (
            mode === "business"
        ) {

            // ==================================================
            // RESET HOME WORKSPACE CONTEXT
            // ==================================================

            window.EMFHomeDemo = false;

            // Business is now the active workspace
            window.AppMode.current = "business";

            window.updateProjectWorkspaceTitle?.();

            window.WorkspaceAccess =
                window.WorkspaceAccess || {};

            window.WorkspaceAccess.mode =
                "business";


            // ==================================================
            // HOME USER → BUSINESS DEMO
            // ==================================================

            if (
                experience.mode === "demo" &&
                experience.demoType === "business" &&
                window.EMFProductContext?.account?.role !== "professional"
            ) {

                console.log(
                    "🏢 HOME USER → BUSINESS DEMO",
                    {
                        role:
                            window.EMFProductContext
                                ?.account
                                ?.role,

                        experience
                    }
                );


                // Remove Home project from active state
                AppState.project = null;
                window.project = null;

                currentProjectId = null;
                activeProject = null;


                // IMPORTANT:
                // Business demo owns the workspace now.
                window.EMFBusinessDemo = true;

                window.WorkspaceAccess.mode =
                    "business_demo";


                await window.loadBusinessDemoExperience?.();

                return;
            }


            // ------------------------------------------------
            // PROFESSIONAL ASSESSMENT — SKIP BUSINESS RESTORE
            // -----------------------------------------------
            console.log("PROFESSIONAL RESTORE DECISION:", {
                isProfessionalAssessment,
                requestedWorkspace:
                    sessionStorage.getItem("requestedWorkspace"),
                hasProfessionalAssessmentContext:
                    !!sessionStorage.getItem("professionalAssessmentContext"),
                targetProjectId,
                role:
                    window.EMFProductContext?.account?.role,
                canvasProjectId:
                    window.professionalAssessmentCanvasProject?.project_id,
                canvasAssessmentId:
                    window.professionalAssessmentCanvasProject?.assessmentDatabaseId
            });

            if (isProfessionalAssessment) {
                console.log(
                    "🔐 Professional Assessment — activating isolated Canvas project.",
                    {
                        hasContext: !!sessionStorage.getItem("professionalAssessmentContext"),
                        hasCanvasProject: !!window.professionalAssessmentCanvasProject
                    }
                );

                activeProject =
                    window.professionalAssessmentCanvasProject || null;

                AppState.project = activeProject;
                window.project = activeProject;

                currentProjectId = null;
            } else {



                // ------------------------------------------------
                // EXISTING PERSISTED BUSINESS PROJECT
                // ------------------------------------------------

                if (
                    targetProjectId
                ) {

                    console.trace(
                        "🔥🔥 BUSINESS PROJECT RESTORE TRACE",
                        targetProjectId
                    );

                    console.error(
                        "🔥 LOADING BUSINESS PROJECT",
                        {
                            projectId:
                                targetProjectId
                        }
                    );


                    currentProjectId =
                        String(
                            targetProjectId
                        );




                    console.error("🚨 BUSINESS LOAD START", {
                        mode,
                        targetProjectId,
                        skipProjectRestore: options.skipProjectRestore,
                        leavingHomeDemo
                    });


                    console.error("🚨 BUSINESS LOAD START", {
                        mode,
                        targetProjectId
                    });

                    const loaded =
                        await window.loadProject(targetProjectId);

                    console.error("🚨 BUSINESS LOAD FINISHED", {
                        mode,
                        targetProjectId,
                        loaded
                    });

                    console.log("🔎 OPEN PROJECT LOAD RESULT", {
                        mode,
                        targetProjectId,
                        loaded,
                        currentProjectId: window.currentProjectId,
                        appProjectId:
                            window.AppState?.project?.project_id ??
                            window.AppState?.project?.id ??
                            null,
                        homeProjectId:
                            window.AppState?.homeProject?.project_id ??
                            window.AppState?.homeProject?.id ??
                            null,
                        businessProjectId:
                            window.AppState?.businessProject?.project_id ??
                            window.AppState?.businessProject?.id ??
                            null
                    });


                    if (
                        !loaded
                    ) {

                        console.error(
                            "❌ BUSINESS PROJECT LOAD FAILED",
                            {
                                targetProjectId
                            }
                        );


                        AppState.project =
                            null;

                        window.project =
                            null;

                        currentProjectId =
                            null;

                        activeProject =
                            null;
                    }

                    else {

                        console.error(
                            "🔥 BUSINESS STATE AFTER LOAD",
                            {
                                businessProjectId:
                                    AppState.businessProject?.id ??
                                    AppState.businessProject?.project_id ??
                                    null,

                                businessProjectType:
                                    AppState.businessProject?.type ??
                                    null,

                                stateProjectId:
                                    AppState.project?.id ??
                                    AppState.project?.project_id ??
                                    null,

                                stateProjectType:
                                    AppState.project?.type ??
                                    null
                            }
                        );

                        activeProject =
                            AppState.project ||
                            AppState.businessProject ||
                            null;
                    }
                }



                // ------------------------------------------------
                // BUSINESS PROJECT ALREADY CREATED IN MEMORY
                // ------------------------------------------------
                //
                // This is the New Project path.
                //
                // New Project creates AppState.businessProject
                // and then switches to Business.
                //
                // ------------------------------------------------

                else if (
                    AppState.businessProject
                ) {

                    activeProject =
                        AppState.businessProject;


                    AppState.project =
                        activeProject;

                    window.project =
                        activeProject;


                    currentProjectId =
                        activeProject
                            ?.project_id ??
                        activeProject
                            ?.id ??
                        null;


                    console.error(
                        "🔥 NEW BUSINESS PROJECT ACTIVE",
                        {
                            projectId:
                                currentProjectId,

                            floors:
                                activeProject
                                    ?.floors
                                    ?.length ||
                                0
                        }
                    );
                }


                // ------------------------------------------------
                // NO BUSINESS PROJECT
                // ------------------------------------------------

                else {

                    // --------------------------------------------
                    // IMPORTANT:
                    //
                    // DO NOT create a Business project here.
                    //
                    // New Project creates it.
                    // Open Project loads it.
                    //
                    // --------------------------------------------

                    activeProject =
                        null;

                    AppState.project =
                        null;

                    window.project =
                        null;

                    currentProjectId =
                        null;


                    console.error(
                        "🔥 BUSINESS HAS NO ACTIVE PROJECT"
                    );
                }

            }
        }


        // ==================================================
        // RESET TRANSIENT UI
        // ==================================================

        if (
            AppState.ui
        ) {

            AppState.ui.mode =
                "idle";

            AppState.ui.selectedRoom =
                null;

            AppState.ui.selectedZone =
                null;

            AppState.ui.selectedSource =
                null;

            AppState.ui.roomDraft =
                null;

            AppState.ui.zoneDraft =
                null;
        }


        window.hoveredRoom =
            null;

        window.activeRoom =
            null;

        window.selectedSource =
            null;

        window.draggingSource =
            null;

        window.selectedGridPoint =
            null;

        window.roomDrawing =
            false;

        window.gridPreview =
            null;

        window.measurePreview =
            null;


        // ==================================================
        // RESET SCALE TOOL
        // ==================================================

        window.scaleTool =
            window.scaleTool ||
            {};

        window.scaleTool.active =
            false;

        window.scaleTool.points =
            [];

        window.scaleTool.calibrated =
            false;

        window.scaleTool.metersPerPixel =
            0;


        // ==================================================
        // NO ACTIVE PROJECT
        // ==================================================
        //
        // This is now a valid application state.
        //
        // The user sees:
        //
        //     New Project
        //     Open Project
        //
        // and NOT:
        //
        //     Main Floor
        //     Plan
        //     Upload Floor Plan
        //     Lifestyle Areas
        //
        // ==================================================

        if (
            !activeProject
        ) {

            window.planImage =
                null;

            if (
                typeof planImage !==
                "undefined"
            ) {

                planImage =
                    null;
            }


            // ----------------------------------------------
            // FLOOR TABS
            // ----------------------------------------------

            const homeFloorTabs =
                document.getElementById(
                    "homeFloorTabs"
                );

            const businessFloorTabs =
                document.getElementById(
                    "businessFloorTabs"
                );


            if (
                homeFloorTabs
            ) {

                homeFloorTabs.innerHTML =
                    "";

                homeFloorTabs.style.display =
                    "none";
            }


            if (
                businessFloorTabs
            ) {

                businessFloorTabs.innerHTML =
                    "";

                businessFloorTabs.style.display =
                    "none";
            }


            // ----------------------------------------------
            // CURRENT FLOOR CARD
            // ----------------------------------------------

            const homeCurrentFloorCard =
                document.getElementById(
                    "homeCurrentFloorCard"
                );


            if (
                homeCurrentFloorCard
            ) {

                homeCurrentFloorCard.innerHTML =
                    "";

                homeCurrentFloorCard.style.display =
                    "none";
            }


            // ----------------------------------------------
            // HOME EMPTY PLAN
            // ----------------------------------------------

            const homeEmptyPlanState =
                document.getElementById(
                    "homeEmptyPlanState"
                );


            if (
                homeEmptyPlanState
            ) {

                homeEmptyPlanState.style.display =
                    "none";
            }


            // ----------------------------------------------
            // HOME PLAN ACTIONS
            // ----------------------------------------------

            const homePlanActions =
                document.getElementById(
                    "homePlanActions"
                );


            if (
                homePlanActions
            ) {

                homePlanActions.style.display =
                    "none";
            }


            // ----------------------------------------------
            // BUSINESS PLAN ACTIONS
            // ----------------------------------------------

            const businessPlanActions =
                document.getElementById(
                    "businessPlanActions"
                );


            if (
                businessPlanActions
            ) {

                businessPlanActions.style.display =
                    "none";
            }


            // ----------------------------------------------
            // BUSINESS PROJECT TOGGLES
            // ----------------------------------------------

            const businessProjectToggles =
                document.getElementById(
                    "businessProjectToggles"
                );


            if (
                businessProjectToggles
            ) {

                businessProjectToggles.style.display =
                    window.AppMode?.current === "business" &&
                        window.EMFHomeDemo !== true
                        ? "flex"
                        : "none";
            }

            console.log("[TOGGLES HIDDEN]", {
                mode: window.workspaceMode,
                appMode: window.AppState?.ui?.mode,
                display: businessProjectToggles.style.display,
                time: new Date().toISOString()
            });

            // CLEAR ALL PREVIOUS ROOM PROGRESS UI
            const roomProgressTop =
                document.getElementById("roomProgressTop");

            if (roomProgressTop) {
                roomProgressTop.replaceChildren();
                roomProgressTop.style.setProperty("display", "none", "important");
            }

            // Clear stale room cards from the previous project.
            document.querySelectorAll(".room-progress-item").forEach(card => {
                card.remove();
            });


            // ----------------------------------------------
            // GENERAL UI
            // ----------------------------------------------

            updateWorkspaceUI?.(options);
            updateHomeWorkflow?.();
            updateHomeLocks?.();
            updateHomeEmptyPlanState?.();
            updateHomeProfessionalAssessment?.();
            if (mode === "home") {
                requestAnimationFrame(() => {
                    window.updateProjectHeader?.();
                });
            } else {
                updateProjectHeader?.();
            }
            updateWorkflowUI?.();
            updateCurrentExposure?.();

            updateEMFProductContext?.();


            // ----------------------------------------------
            // RENDER
            // ----------------------------------------------

            requestRender?.();


            console.error(
                "🔥 NO ACTIVE PROJECT UI READY",
                {
                    mode
                }
            );


            console.log(
                "🔥 MODE SWITCH COMPLETE",
                {
                    mode,
                    projectId:
                        null,
                    projectType:
                        null,
                    floors:
                        0
                }
            );


            console.log(
                "================================="
            );

            return;
        }


        // ==================================================
        // ACTIVE PROJECT SAFETY
        // ==================================================

        const project =
            activeProject;


        AppState.project =
            project;

        window.project =
            project;


        // ==================================================
        // CURRENT FLOOR
        // ==================================================

        if (
            !Array.isArray(
                project?.floors
            )
        ) {

            project.floors =
                [];
        }


        if (
            project.floors.length > 0
        ) {

            if (
                project.currentFloorIndex ===
                undefined ||
                project.currentFloorIndex ===
                null ||
                project.currentFloorIndex < 0 ||
                project.currentFloorIndex >=
                project.floors.length
            ) {

                project.currentFloorIndex =
                    0;
            }
        }

        else {

            project.currentFloorIndex =
                0;
        }


        const activeFloor =
            getCurrentFloor?.();


        // ==================================================
        // RESET OLD PLAN IMAGE
        // ==================================================
        //
        // Important when switching between projects/modes.
        //
        // loadFloorImage() restores the image if one exists.
        //
        // ==================================================

        window.planImage =
            null;

        if (
            typeof planImage !==
            "undefined"
        ) {

            planImage =
                null;
        }


        // ==================================================
        // LOAD IMAGE
        // ==================================================

        if (
            activeFloor
        ) {

            console.error(
                "🔥 MODE SWITCH LOAD FLOOR IMAGE",
                {
                    mode,

                    floorId:
                        activeFloor.id,

                    floorName:
                        activeFloor.name,

                    hasImage:
                        !!activeFloor.image,

                    hasImageData:
                        !!activeFloor.imageData,

                    imageFileName:
                        activeFloor.imageFileName
                }
            );


            loadFloorImage(
                activeFloor
            );


            // ----------------------------------------------
            // RESTORE SCALE
            // ----------------------------------------------

            if (
                mode === "business"
            ) {

                window.scaleTool.calibrated =
                    !!activeFloor.scaleConfirmed;

                window.scaleTool.metersPerPixel =
                    activeFloor.currentScale ||
                    0;
            }
        }


        // ==================================================
        // FLOOR TABS
        // ==================================================

        const homeFloorTabs =
            document.getElementById(
                "homeFloorTabs"
            );

        const businessFloorTabs =
            document.getElementById(
                "businessFloorTabs"
            );


        if (
            homeFloorTabs
        ) {

            homeFloorTabs.style.display =
                mode === "home"
                    ? "flex"
                    : "none";
        }


        if (
            businessFloorTabs
        ) {

            businessFloorTabs.style.display =
                mode === "business"
                    ? "flex"
                    : "none";
        }

        // ==================================================
        // ROOM PANEL
        // ==================================================

        const roomProgressTop =
            document.getElementById(
                "roomProgressTop"
            );


        if (
            roomProgressTop
        ) {

            if (
                mode === "business"
            ) {

                roomProgressTop.style.display =
                    "flex";
            }

            else {

                roomProgressTop.innerHTML =
                    "";

                roomProgressTop.style.display =
                    "none";
            }
        }


        // ==================================================
        // FLOOR UI
        // ==================================================

        if (mode === "home") {
            renderHomeFloorTabs?.();
            window.renderHomeCurrentFloorCard?.();
        } else {
            renderBusinessFloorTabs?.();
        }

        renderFloorTabs?.();

        if (homeCheck) {

            homeCheck.style.display =
                isHome
                    ? "inline-flex"
                    : "none";
        }

        // ==================================================
        // GENERAL UI
        // ==================================================

        updateWorkspaceUI?.();
        updateHomeWorkflow?.();
        updateHomeLocks?.();
        updateHomeEmptyPlanState?.();
        updateHomeProfessionalAssessment?.();
        updateProjectHeader?.();
        updateWorkflowUI?.();
        updateCurrentExposure?.();

        updateEMFProductContext?.();

        // ==================================================
        // RENDER
        // ==================================================

        requestRender?.();

        if (mode === "home") {
            console.log("[RESTORE CALL]", {
                mode,
                homeMeasurements: !!window.HomeMeasurements,
                restoreFunction: typeof window.HomeMeasurements?.restoreWorkspace
            });

            window.HomeMeasurements?.restoreWorkspace?.();
        }
        // ==================================================
        // FINAL DEBUG
        // ==================================================

        console.error(
            "🔥 PROJECT MODE SWITCH COMPLETE",
            {
                mode,

                projectId:
                    project
                        ?.project_id ??
                    project
                        ?.id ??
                    null,

                projectType:
                    project
                        ?.projectType ??
                    project
                        ?.type ??
                    null,

                floors:
                    project
                        ?.floors
                        ?.length ||
                    0,

                currentFloorIndex:
                    project
                        ?.currentFloorIndex,

                activeFloor:
                    getCurrentFloor?.()
                        ?.name,

                activeFloorImage:
                    !!getCurrentFloor?.()
                        ?.image,

                activeFloorImageData:
                    !!getCurrentFloor?.()
                        ?.imageData
            }
        );


        requestAnimationFrame(
            () => {

                const floor =
                    getCurrentFloor?.();

                window.updateWorkflowUI?.();

                console.error(
                    "🔥🔥 AFTER MODE SWITCH RENDER",
                    {
                        mode,

                        projectId:
                            AppState.project
                                ?.project_id ??
                            AppState.project
                                ?.id ??
                            null,

                        projectType:
                            AppState.project
                                ?.projectType ??
                            AppState.project
                                ?.type ??
                            null,

                        floorIndex:
                            AppState.project
                                ?.currentFloorIndex,

                        floorId:
                            floor?.id,

                        floorName:
                            floor?.name,

                        image:
                            !!floor?.image,

                        imageData:
                            !!floor?.imageData,

                        rooms:
                            floor?.rooms?.length ||
                            0,

                        zones:
                            floor?.zones?.length ||
                            0,

                        sources:
                            floor?.sources?.length ||
                            0,

                        canvasWidth:
                            window.canvas?.width,

                        canvasHeight:
                            window.canvas?.height,

                        planImageWidth:
                            window.planImage
                                ?.naturalWidth ??
                            window.planImage
                                ?.width ??
                            null,

                        planImageHeight:
                            window.planImage
                                ?.naturalHeight ??
                            window.planImage
                                ?.height ??
                            null
                    }
                );
            }
        );


        console.log(
            "🔥 MODE SWITCH COMPLETE",
            {
                mode,

                projectId:
                    project
                        ?.project_id ??
                    project
                        ?.id ??
                    null,

                projectType:
                    project
                        ?.projectType ??
                    project
                        ?.type ??
                    null,

                floors:
                    project
                        ?.floors
                        ?.length ||
                    0,

                currentFloorIndex:
                    project
                        ?.currentFloorIndex
            }
        );


        console.log(
            "================================="
        );
    }

    console.log("DEBUG: updating workspaceCurrentMode", {
        mode: window.AppMode?.current,
        element: document.getElementById("workspaceCurrentMode")?.textContent
    });



    window.updateWorkspaceAccessBadge?.();
    window.updateWorkspaceAccessActiveState?.();

    if (
        window.AppMode?.current === "home" &&
        localStorage.getItem("openHomeSimpleReport") === "1"
    ) {
        localStorage.removeItem("openHomeSimpleReport");

        const homeProject =
            window.AppState?.homeProject ||
            window.AppState?.project ||
            window.project;

        const projectId =
            homeProject?.project_id ||
            homeProject?.id;

        if (!projectId) {
            console.error("[HOME SIMPLE REPORT] Home project ID is unavailable");
            alert("Unable to identify the selected Property project.");
        } else {
            currentProjectId = String(projectId);

            if (typeof window.generatePDF === "function") {
                await window.generatePDF("simple");
            } else {
                console.error("[HOME SIMPLE REPORT] generatePDF is unavailable");
            }
        }
    }

    console.timeEnd("setAppMode TOTAL");

    console.log("✅ SET APP MODE FINISHED");
}

// ============================================================
// BUSINESS DEMO EXPERIENCE
// Home user → Business workspace
// Frontend-only. NEVER creates or loads a real project.
// ============================================================
async function loadBusinessDemoExperience() {



    // ========================================================
    // DEMO PROJECT
    // ========================================================

    const demoProject = {

        id:
            "demo-business-assessment",

        project_id:
            "demo-business-assessment",

        name:
            "Demo Assessment · Example Office",

        type:
            "business",

        isDemo:
            true,

        demo:
            true,


        // ----------------------------------------------------
        // FLOORS
        // ----------------------------------------------------

        floors: [

            {
                id:
                    "demo-floor-1",

                name:
                    "Main Floor",

                rooms: [
                    {
                        id:
                            "demo-room-1",

                        code:
                            "R01",

                        name:
                            "Office",

                        type:
                            "office",

                        image:
                            "/assets/demo/rooms/office.png",

                        heatmap:
                            "/assets/demo/heatmap/office_heatmap.png",

                        area:
                            28,

                        coverage:
                            82,

                        risk:
                            "medium",

                        sources:
                            3,

                        recommendations:
                            2,

                        zones: [],
                        measurements: [],
                        gridPoints: []
                    },


                    {
                        id:
                            "demo-room-2",

                        code:
                            "R02",

                        name:
                            "Meeting Room",

                        type:
                            "meeting",

                        image:
                            "/assets/demo/rooms/meeting-room.png",

                        heatmap:
                            "/assets/demo/heatmap/meeting-room-heatmap.png",

                        area:
                            34,

                        coverage:
                            91,

                        risk:
                            "low",

                        sources:
                            2,

                        recommendations:
                            1,

                        zones: [],
                        measurements: [],
                        gridPoints: []
                    },


                    {
                        id:
                            "demo-room-3",

                        code:
                            "R03",

                        name:
                            "Open Workspace",

                        type:
                            "workspace",

                        image:
                            "/assets/demo/rooms/open-workspace.png",

                        heatmap:
                            "/assets/demo/heatmap/open-workspace-heatmap.png",

                        area:
                            86,

                        coverage:
                            76,

                        risk:
                            "high",

                        sources:
                            4,

                        recommendations:
                            3,

                        zones: [],
                        measurements: [],
                        gridPoints: []
                    }
                ],

                zones: [],
                sources: [],
                measurements: [],
                gridPoints: []
            },


            {
                id:
                    "demo-floor-2",

                name:
                    "Floor 2",

                rooms: [

                    {
                        id:
                            "demo-room-4",

                        code:
                            "R04",

                        name:
                            "Private Office",

                        type:
                            "office",

                        image:
                            "/assets/demo/rooms/private-office.png",

                        heatmap:
                            "/assets/demo/heatmap/private-office-heatmap.png",

                        area:
                            22,

                        coverage:
                            88,

                        risk:
                            "low",

                        sources:
                            2,

                        recommendations:
                            1,

                        zones: [],
                        measurements: [],
                        gridPoints: []
                    },


                    {
                        id:
                            "demo-room-5",

                        code:
                            "R05",

                        name:
                            "Break Room",

                        type:
                            "rest",

                        image:
                            "/assets/demo/rooms/break-room.png",

                        heatmap:
                            "/assets/demo/heatmap/break-room-heatmap.png",

                        area:
                            19,

                        coverage:
                            73,

                        risk:
                            "medium",

                        sources:
                            3,

                        recommendations:
                            2,

                        zones: [],
                        measurements: [],
                        gridPoints: []
                    }
                ],

                zones: [],
                sources: [],
                measurements: [],
                gridPoints: []
            }
        ],


        // ----------------------------------------------------
        // PROPERTY-LEVEL BUSINESS DATA
        // ----------------------------------------------------

        zones: [],

        sources: [],

        measurements: [],

        gridPoints: [],

        recommendations: []
    };


    // ========================================================
    // DEMO ANALYSIS
    // ========================================================

    const demoAnalysis = {


        // ----------------------------------------------------
        // COVERAGE
        // ----------------------------------------------------

        coverage: {

            measured_points:
                124,

            total_points:
                156,

            coverage:
                79
        },


        // ----------------------------------------------------
        // ROOM SUMMARY
        // ----------------------------------------------------

        room_summary: [

            {
                room_id:
                    "demo-room-1",

                room_name:
                    "Office",

                risk:
                    "medium",

                coverage:
                    82
            },


            {
                room_id:
                    "demo-room-2",

                room_name:
                    "Meeting Room",

                risk:
                    "low",

                coverage:
                    91
            },


            {
                room_id:
                    "demo-room-3",

                room_name:
                    "Open Workspace",

                risk:
                    "high",

                coverage:
                    76
            },


            {
                room_id:
                    "demo-room-4",

                room_name:
                    "Private Office",

                risk:
                    "low",

                coverage:
                    88
            },


            {
                room_id:
                    "demo-room-5",

                room_name:
                    "Break Room",

                risk:
                    "medium",

                coverage:
                    73
            }
        ],


        // ----------------------------------------------------
        // FLOOR ANALYSIS
        // ----------------------------------------------------

        floors: [

            {
                id:
                    "demo-floor-1",

                name:
                    "Main Floor",

                floorName:
                    "Main Floor",

                rooms: [

                    {
                        id:
                            "demo-room-1",

                        code:
                            "R01",

                        name:
                            "Office",

                        type:
                            "office",

                        area:
                            28,

                        risk:
                            "medium",

                        coverage:
                            82,

                        zones: [],
                        sources: [],
                        measurements: [],
                        gridPoints: []
                    },


                    {
                        id:
                            "demo-room-2",

                        code:
                            "R02",

                        name:
                            "Meeting Room",

                        type:
                            "meeting",

                        area:
                            34,

                        risk:
                            "low",

                        coverage:
                            91,

                        zones: [],
                        sources: [],
                        measurements: [],
                        gridPoints: []
                    },


                    {
                        id:
                            "demo-room-3",

                        code:
                            "R03",

                        name:
                            "Open Workspace",

                        type:
                            "workspace",

                        area:
                            86,

                        risk:
                            "high",

                        coverage:
                            76,

                        zones: [],
                        sources: [],
                        measurements: [],
                        gridPoints: []
                    }
                ],

                zones: [],
                sources: [],
                measurements: [],
                gridPoints: []
            },


            {
                id:
                    "demo-floor-2",

                name:
                    "Floor 2",

                floorName:
                    "Floor 2",

                rooms: [

                    {
                        id:
                            "demo-room-4",

                        code:
                            "R04",

                        name:
                            "Private Office",

                        type:
                            "office",

                        area:
                            22,

                        risk:
                            "low",

                        coverage:
                            88,

                        zones: [],
                        sources: [],
                        measurements: [],
                        gridPoints: []
                    },


                    {
                        id:
                            "demo-room-5",

                        code:
                            "R05",

                        name:
                            "Break Room",

                        type:
                            "rest",

                        area:
                            19,

                        risk:
                            "medium",

                        coverage:
                            73,

                        zones: [],
                        sources: [],
                        measurements: [],
                        gridPoints: []
                    }
                ],

                zones: [],
                sources: [],
                measurements: [],
                gridPoints: []
            }
        ],


        // ----------------------------------------------------
        // BUSINESS SOURCES
        // ----------------------------------------------------

        sources: [

            {
                id:
                    "demo-source-router",

                name:
                    "Wi-Fi Router",

                type:
                    "RF",

                room:
                    "Office",

                room_id:
                    "demo-room-1"
            },


            {
                id:
                    "demo-source-access-point",

                name:
                    "Wireless Access Point",

                type:
                    "RF",

                room:
                    "Open Workspace",

                room_id:
                    "demo-room-3"
            },


            {
                id:
                    "demo-source-server",

                name:
                    "Network Equipment",

                type:
                    "RF",

                room:
                    "Office",

                room_id:
                    "demo-room-1"
            },


            {
                id:
                    "demo-source-monitor",

                name:
                    "Large Display",

                type:
                    "RF",

                room:
                    "Meeting Room",

                room_id:
                    "demo-room-2"
            },


            {
                id:
                    "demo-source-laptop",

                name:
                    "Laptop Workstation",

                type:
                    "RF",

                room:
                    "Open Workspace",

                room_id:
                    "demo-room-3"
            },


            {
                id:
                    "demo-source-printer",

                name:
                    "Office Printer",

                type:
                    "RF",

                room:
                    "Private Office",

                room_id:
                    "demo-room-4"
            },


            {
                id:
                    "demo-source-router-2",

                name:
                    "Wireless Router",

                type:
                    "RF",

                room:
                    "Break Room",

                room_id:
                    "demo-room-5"
            }
        ],


        // ----------------------------------------------------
        // BUSINESS RECOMMENDATIONS
        // ----------------------------------------------------

        recommendations: [

            {
                id:
                    "demo-rec-office",

                category:
                    "RF",

                priority:
                    "high",

                title:
                    "Review wireless equipment placement in the Office",

                room_id:
                    "demo-room-1"
            },


            {
                id:
                    "demo-rec-workspace",

                category:
                    "RF",

                priority:
                    "high",

                title:
                    "Review wireless source density in the Open Workspace",

                room_id:
                    "demo-room-3"
            },


            {
                id:
                    "demo-rec-meeting",

                category:
                    "RF",

                priority:
                    "medium",

                title:
                    "Review display and wireless equipment placement",

                room_id:
                    "demo-room-2"
            },


            {
                id:
                    "demo-rec-private",

                category:
                    "RF",

                priority:
                    "low",

                title:
                    "Review wireless device placement in the Private Office",

                room_id:
                    "demo-room-4"
            },


            {
                id:
                    "demo-rec-break",

                category:
                    "RF",

                priority:
                    "medium",

                title:
                    "Review wireless source placement in the Break Room",

                room_id:
                    "demo-room-5"
            }
        ],


        // ----------------------------------------------------
        // INSIGHTS
        // ----------------------------------------------------

        insights: [

            {
                id:
                    "demo-insight-1",

                type:
                    "risk",

                title:
                    "Open Workspace",

                description:
                    "The Open Workspace is the highest-priority area in this example professional assessment."
            },


            {
                id:
                    "demo-insight-2",

                type:
                    "coverage",

                title:
                    "Measurement Coverage",

                description:
                    "The example assessment contains 124 measured points out of 156 planned points."
            },


            {
                id:
                    "demo-insight-3",

                type:
                    "sources",

                title:
                    "EMF Sources",

                description:
                    "Seven example EMF sources are included to demonstrate professional source analysis."
            }
        ],


        // ----------------------------------------------------
        // REPORT STATUS
        // ----------------------------------------------------

        report_status: {

            valid:
                true,

            generated:
                true,

            status:
                "demo"
        }
    };


    // ========================================================
    // FRONTEND-ONLY STATE
    // ========================================================

    AppState.businessDemoProject =
        demoProject;

    AppState.businessDemoAnalysis =
        demoAnalysis;


    // IMPORTANT:
    //
    // This is NOT a real project.
    //
    // NEVER:
    // - create a database project
    // - save business_project_id
    // - call createProject()
    // - call loadProject()
    //
    // ========================================================

    AppState.project =
        demoProject;

    window.project =
        demoProject;


    // ========================================================
    // DEMO UI STATE
    // ========================================================

    window.EMFHomeDemo =
        false;

    window.EMFBusinessDemo =
        true;

    document.body.classList.remove("home-demo-active");
    document.body.classList.add("business-demo-active");



    const homeSidebar = document.getElementById("myWellnessSidebar");

    if (homeSidebar) {
        homeSidebar.dataset.demoPreviousDisplay = homeSidebar.style.display;
        homeSidebar.style.display = "none";
    }

    window.EMFWorkspaceExperience = {

        mode:
            "demo",

        demoType:
            "business"
    };


    window.WorkspaceAccess =
        window.WorkspaceAccess || {};

    window.WorkspaceAccess.mode =
        "business_demo";

    AppMode.current = "business";


    // ========================================================
    // WORKSPACE UI
    // ========================================================

    if (
        typeof updateWorkspaceUI ===
        "function"
    ) {

        updateWorkspaceUI();
    }


    if (
        typeof updateProjectHeader ===
        "function"
    ) {

        updateProjectHeader();
    }


    // ========================================================
    // BUSINESS DEMO UI
    // ========================================================

    if (
        typeof window.renderBusinessDemoWorkspace ===
        "function"
    ) {

        window.renderBusinessDemoWorkspace(
            demoProject,
            demoAnalysis
        );

    } else {

        console.warn(
            "⚠️ renderBusinessDemoWorkspace() not available yet"
        );
    }


    // ========================================================
    // READY
    // ========================================================

    console.log(
        "🏢 BUSINESS DEMO READY",
        {

            project:
                demoProject.name,

            floors:
                demoProject.floors.length,

            rooms:
                demoAnalysis.room_summary.length,

            measurements:
                demoAnalysis.coverage.measured_points,

            sources:
                demoAnalysis.sources.length,

            recommendations:
                demoAnalysis.recommendations.length
        }
    );
}



function updateWorkspaceMenuState() {

    const businessItem =
        document.getElementById("workspaceBusinessItem");

    const homeItem =
        document.getElementById("workspaceHomeItem");

    const businessCheck =
        document.getElementById("workspaceBusinessCheck");

    const homeCheck =
        document.getElementById("workspaceHomeCheck");

    const isBusiness =
        window.AppMode?.current === "business";

    // --------------------------------------------
    // ACTIVE ITEM
    // --------------------------------------------

    if (businessItem) {
        businessItem.classList.toggle(
            "workspace-menu-item-active",
            isBusiness
        );
    }

    if (homeItem) {
        homeItem.classList.toggle(
            "workspace-menu-item-active",
            !isBusiness
        );
    }

    // --------------------------------------------
    // CHECKMARKS
    // EXACTLY ONE MUST BE VISIBLE
    // --------------------------------------------

    if (businessCheck) {
        businessCheck.style.display =
            isBusiness
                ? "inline-flex"
                : "none";
    }

    if (homeCheck) {
        homeCheck.style.display =
            isBusiness
                ? "none"
                : "inline-flex";
    }
}

// ==================================================
// HOME DEMO EXPERIENCE
// ==================================================
async function loadHomeDemoExperience() {

    console.log(
        "🏠 LOADING HOME DEMO EXPERIENCE"
    );


    // ==================================================
    // FRONTEND-ONLY DEMO PROPERTY
    // ==================================================

    const demoProject = {

        id:
            "demo-home-property",

        project_id:
            "demo-home-property",

        name:
            "Example Apartment",

        project_name:
            "Example Apartment",

        type:
            "home",

        workspace:
            "home",

        isDemo:
            true,

        demo:
            true,

        demoType:
            "home",

        propertyId:
            null,

        assessmentId:
            null,

        propertyHealthRecordId:
            "demo-phr",

        currentFloorIndex:
            0,


        // ==================================================
        // FLOORS
        // ==================================================

        floors: [

            {

                id:
                    "demo-home-floor-1",

                name:
                    "Main Floor",

                floorName:
                    "Main Floor",


                // ------------------------------------------
                // ROOMS
                // ------------------------------------------

                rooms: [

                    {

                        id:
                            "demo-bedroom",

                        code:
                            "R01",

                        name:
                            "Bedroom",

                        type:
                            "sleep",

                        area:
                            18,

                        coverage:
                            92,

                        risk:
                            "low",


                        zones:
                            [],


                        sources: [

                            {
                                id:
                                    "demo-bedroom-router",

                                type:
                                    "Wi-Fi Router",

                                level:
                                    "low"
                            }

                        ],


                        measurements: {

                            rf:
                                18,

                            electric:
                                0.7,

                            magnetic:
                                0.9
                        },


                        gridPoints:
                            []

                    },


                    {

                        id:
                            "demo-office",

                        code:
                            "R02",

                        name:
                            "Home Office",

                        type:
                            "work",

                        area:
                            14,

                        coverage:
                            88,

                        risk:
                            "moderate",


                        zones:
                            [],


                        sources: [

                            {
                                id:
                                    "demo-office-wifi",

                                type:
                                    "Wi-Fi",

                                level:
                                    "moderate"
                            },

                            {
                                id:
                                    "demo-office-laptop",

                                type:
                                    "Laptop",

                                level:
                                    "low"
                            }

                        ],


                        measurements: {

                            rf:
                                74,

                            electric:
                                1.2,

                            magnetic:
                                1.1
                        },


                        gridPoints:
                            []

                    },


                    {

                        id:
                            "demo-living",

                        code:
                            "R03",

                        name:
                            "Living Room",

                        type:
                            "rest",

                        area:
                            24,

                        coverage:
                            94,

                        risk:
                            "low",


                        zones:
                            [],


                        sources: [

                            {
                                id:
                                    "demo-living-tv",

                                type:
                                    "Smart TV",

                                level:
                                    "low"
                            }

                        ],


                        measurements: {

                            rf:
                                32,

                            electric:
                                0.9,

                            magnetic:
                                0.8
                        },


                        gridPoints:
                            []

                    }

                ],


                // ------------------------------------------
                // FLOOR-LEVEL ARRAYS
                // ------------------------------------------

                zones:
                    [],

                sources:
                    [],

                measurements:
                    [],

                gridPoints:
                    []

            }

        ],


        // ==================================================
        // LIFESTYLE AREAS
        // ==================================================

        lifestyleAreas: [

            {

                id:
                    "sleep",

                name:
                    "Sleep",

                room:
                    "Bedroom",

                priority:
                    "high",

                exposure:
                    "low"
            },


            {

                id:
                    "work",

                name:
                    "Work",

                room:
                    "Home Office",

                priority:
                    "medium",

                exposure:
                    "moderate"
            },


            {

                id:
                    "rest",

                name:
                    "Rest",

                room:
                    "Living Room",

                priority:
                    "medium",

                exposure:
                    "low"
            }

        ],


        // ==================================================
        // PROPERTY-LEVEL SOURCES
        // ==================================================

        sources: [

            {

                id:
                    "demo-source-router",

                name:
                    "Wi-Fi Router",

                category:
                    "RF",

                location:
                    "Home Office",

                level:
                    "moderate"
            },


            {
                id: "demo-source-mobile-tower",
                name: "Mobile Tower",
                category: "RF",
                location: "Outside Property",
                level: "moderate"
            },
            {
                id: "demo-source-power-grid",
                name: "Power Grid",
                category: "Electrical",
                location: "Outside Property",
                level: "low"
            }

        ],


        // ==================================================
        // RECOMMENDATIONS
        // ==================================================

        recommendations: [

            {

                id:
                    "demo-rec-sleep",

                priority:
                    "high",

                category:
                    "sleep",

                title:
                    "Reduce wireless exposure near the sleeping area",

                text:
                    "Keep wireless sources away from the bed where practical."
            },


            {

                id:
                    "demo-rec-work",

                priority:
                    "medium",

                category:
                    "work",

                title:
                    "Review wireless devices in the work area",

                text:
                    "Consider distance and placement of wireless devices around the workspace."
            },


            {

                id:
                    "demo-rec-rest",

                priority:
                    "medium",

                category:
                    "rest",

                title:
                    "Maintain distance from active wireless sources",

                text:
                    "Use practical distance and placement strategies in frequently used areas."
            }

        ],


        // ==================================================
        // INSIGHTS
        // ==================================================

        insights: {

            overall:
                "Low to moderate exposure profile",

            coverage:
                91,

            measuredAreas:
                3,

            lifestyleAreas:
                3,

            sources:
                3,

            recommendations:
                3
        }

    };


    // ==================================================
    // STORE DEMO STATE
    // ==================================================

    AppState.homeDemoProject =
        demoProject;

    AppState.homeDemoAnalysis = {

        property:
            demoProject,

        lifestyleAreas:
            demoProject.lifestyleAreas,

        sources:
            demoProject.sources,

        recommendations:
            demoProject.recommendations,

        insights:
            demoProject.insights

    };


    // ==================================================
    // IMPORTANT:
    // FRONTEND-ONLY DEMO
    // ==================================================

    AppState.project =
        demoProject;

    window.project =
        demoProject;

    window.EMFHomeDemo = true;
    window.EMFBusinessDemo = false;

    document.body.classList.remove("business-demo-active");
    document.body.classList.add("home-demo-active");

    // Hide the Business Demo workspace when Home Demo opens.
    if (typeof window.hideBusinessDemoWorkspace === "function") {
        window.hideBusinessDemoWorkspace();
    }

    const businessDemoWorkspace =
        document.getElementById("businessDemoWorkspace");

    if (businessDemoWorkspace) {
        businessDemoWorkspace.style.display = "none";
    }

    window.AppMode =
        window.AppMode ||
        {};

    window.AppMode.current =
        "home";

    window.updateProjectWorkspaceTitle?.();


    window.WorkspaceAccess =
        window.WorkspaceAccess ||
        {};

    window.WorkspaceAccess.mode =
        "home_demo";


    // ==================================================
    // UI
    // ==================================================

    window.updateWorkspaceUI?.();

    window.updateProjectHeader?.();

    window.updateHomeWorkflow?.();

    window.updateHomeLocks?.();

    window.updateHomeEmptyPlanState?.();

    window.updateHomeProfessionalAssessment?.();

    window.updateWorkflowUI?.();

    window.updateCurrentExposure?.();

    window.updateEMFProductContext?.();

    window.renderFloorTabs?.();

    window.renderHomeFloorTabs?.();

    window.requestRender?.();

    window.renderHomeDemo?.(
        AppState.homeDemoProject,
        AppState.homeDemoAnalysis
    );


    // ==================================================
    // DEBUG
    // ==================================================

    console.log(
        "🏠 HOME DEMO READY",
        {

            projectId:
                demoProject.project_id,

            rooms:
                demoProject
                    .floors?.[0]
                    ?.rooms
                    ?.length || 0,

            zones:
                demoProject
                    .floors?.[0]
                    ?.zones
                    ?.length || 0,

            sources:
                demoProject
                    .floors?.[0]
                    ?.sources
                    ?.length || 0,

            measurements:
                demoProject
                    .floors?.[0]
                    ?.measurements
                    ?.length || 0,

            gridPoints:
                demoProject
                    .floors?.[0]
                    ?.gridPoints
                    ?.length || 0,

            lifestyleAreas:
                demoProject
                    .lifestyleAreas
                    ?.length || 0,

            propertySources:
                demoProject
                    .sources
                    ?.length || 0,

            recommendations:
                demoProject
                    .recommendations
                    ?.length || 0
        }
    );
}

window.loadHomeDemoExperience =
    loadHomeDemoExperience;

function resolveWorkspaceExperience(mode, options = {}) {



    const leavingHomeDemo =
        mode === "business" &&
        window.AppMode?.current === "home" &&
        window.EMFHomeDemo === true;

    const role =
        window.EMFProductContext?.account?.role ||
        "user";

    console.log("WORKSPACE EXPERIENCE ROLE CHECK:", {
        role,
        account: window.EMFProductContext?.account,
        businessProjectId: localStorage.getItem("business_project_id"),
        mode
    });

    const isAdmin =
        window.EMFProductContext?.account?.isAdmin === true;

    // Explicit real-workspace request from the primary workspace button.
    if (options.forceReal === true) {
        return {
            mode: "real",
            workspace: mode
        };
    }

    if (isAdmin) {
        return {
            mode: "real"
        };
    }

    // ==================================================
    // BUSINESS
    // ==================================================

    if (mode === "business") {

        const businessProjectClosed =
            sessionStorage.getItem("business_project_closed") === "true";

        const businessProjectId = businessProjectClosed
            ? null
            : (
                localStorage.getItem("business_project_id") ||
                window.AppState?.businessProject?.project_id ||
                window.AppState?.businessProject?.id ||
                null
            );

        if (
            role === "professional" &&
            businessProjectId &&
            !leavingHomeDemo
        ) {
            return {
                mode: "real",
                projectId: String(businessProjectId)
            };
        }

        if (role === "professional") {
            return {
                mode: "real",
                workspace: "business"
            };
        }

        return {
            mode: "demo",
            demoType: "business"
        };
    }

    // ==================================================
    // HOME
    // ==================================================

    let userId = null;

    try {

        const token =
            localStorage.getItem("token");

        if (token) {

            const payload =
                JSON.parse(
                    atob(
                        token.split(".")[1]
                    )
                );

            userId =
                payload?.sub
                    ? String(payload.sub)
                    : null;
        }

    } catch (error) {

        console.warn(
            "⚠️ Could not resolve current user ID",
            error
        );
    }

    // ==================================================
    // CURRENT HOME PROJECT
    // ==================================================

    const homeProject =
        window.AppState?.homeProject ||
        null;

    // ==================================================
    // HOME — PERSIST ACTIVE PROJECT ID
    // ==================================================

    const activeHomeProjectId =
        homeProject?.project_id ??
        homeProject?.id ??
        null;

    if (activeHomeProjectId) {
        localStorage.setItem(
            "home_project_id",
            String(activeHomeProjectId)
        );

        console.log(
            "🏠 HOME PROJECT ID PERSISTED:",
            activeHomeProjectId
        );
    }


    // ==================================================
    // USER-SPECIFIC HOME PROJECT ID
    // ==================================================

    const userHomeProjectId =
        userId
            ? localStorage.getItem(
                `home_project_id_${userId}`
            )
            : null;

    const homeProjectId =
        activeHomeProjectId ||
        userHomeProjectId ||
        null;

    // ==================================================
    // PROFESSIONAL → REAL HOME
    // Home and Business are independent workspaces.
    // A professional can open Home even before a
    // personal Home project has been created.
    // ==================================================

    if (role === "professional") {

        if (homeProjectId) {
            return {
                mode: "real",
                workspace: "home",
                projectId: String(homeProjectId)
            };
        }

        return {
            mode: "real",
            workspace: "home"
        };
    }

    // ==================================================
    // REGULAR HOME USER
    // ==================================================

    if (homeProjectId) {

        return {
            mode: "real",
            workspace: "home",
            projectId: String(homeProjectId)
        };
    }

    // ==================================================
    // NO HOME PROJECT
    // ==================================================

    return {
        mode: "real",
        workspace: "home"
    };
}


async function closeActiveProject() {
    const mode = window.AppMode?.current || "home";

    // Close Project Actions dropdown when closing the active project.
    const projectActionsDropdown =
        document.getElementById("projectManagementDropdown");

    if (projectActionsDropdown) {
        projectActionsDropdown.style.display = "none";
    }
    const project = mode === "home"
        ? (window.AppState?.homeProject || window.AppState?.project || null)
        : (window.AppState?.project || null);

    if (!project) return;

    const isDemo =
        project.isDemo === true ||
        project.demo === true ||
        String(project.project_id || project.id || "").startsWith("demo-");

    // Preserve the project data; clear only the active workspace state.
    if (mode === "home") {
        window.AppState.homeProject = null;
        localStorage.removeItem("home_project_id");
        localStorage.removeItem("homeProjectId");

        const token = localStorage.getItem("token");
        try {
            const userId = token
                ? JSON.parse(atob(token.split(".")[1])).sub
                : null;
            if (userId) {
                localStorage.removeItem(`home_project_id_${userId}`);
                localStorage.removeItem(`home_workspace_active_${userId}`);
            }
        } catch (error) {
            console.warn("Could not resolve user ID while closing Home project.", error);
        }

        // Prevent the Home Demo from immediately reopening.
        sessionStorage.setItem("home_project_closed", "true");
        window.EMFHomeDemo = false;
        document.body.classList.remove("home-demo-active");
    } else {
        localStorage.removeItem("business_project_id");
        localStorage.removeItem("businessProjectId");

        sessionStorage.setItem("business_project_closed", "true");

        window.AppState.businessProject = null;
    }

    window.AppState.project = null;
    window.project = null;
    window.currentProjectId = null;

    if (mode === "home") {
        window.AppState.homeProject = null;
    }

    if (mode === "business") {
        window.AppState.businessProject = null;
        window.EMFBusinessDemo = false;
        document.body.classList.remove("business-demo-active");
    }

    window.updateWorkspaceUI?.();
    window.updateProjectHeader?.();

    // Hide stale Room Navigator after closing the project.
    const roomStatus = document.getElementById("roomStatus");

    if (roomStatus) {
        roomStatus.style.display = "none";
        roomStatus.innerHTML = "";
    }

    if (mode === "business") {
        const professionalRightSidebar = document.getElementById(
            "professionalRightSidebar"
        );

        if (professionalRightSidebar) {
            professionalRightSidebar.style.display = "none";
        }

        console.log("SIDEBAR CLOSE CHECK", {
            found: !!professionalRightSidebar,
            inlineDisplay: professionalRightSidebar?.style.display,
            computedDisplay: professionalRightSidebar
                ? window.getComputedStyle(professionalRightSidebar).display
                : "element not found"
        });
    }

    console.log("PROJECT CLOSED", { mode, isDemo, projectId: project.project_id || project.id });
}

window.closeActiveProject = closeActiveProject;


function updateWorkspaceUI(options = {}) {


    console.log("[START SCREEN DEBUG]", {
        mode: window.AppMode?.current,
        titleExists: !!document.getElementById("projectStartTitle"),
        subtitleExists: !!document.getElementById("projectStartSubtitle"),
        screenDisplay: document.getElementById("projectStartScreen")?.style.display
    });

    // Remove Home Guided layout when switching to Business mode.
    if (window.AppMode?.current === "business") {
        const canvasArea =
            document.querySelector(".canvas-area");

        canvasArea?.classList.remove(
            "home-guided-layout",
            "historical-read-only"
        );
    }

    const mode =
        window.AppMode?.current ||
        "home";




    // ==================================================
    // WORKSPACE SWITCHER — VISIBILITY + ACTIVE STATE
    // ==================================================

    const experience =
        window.EMFWorkspaceExperience || {};

    const role =
        window.EMFProductContext?.account?.role || "user";

    const isProfessionalHomeDemo =
        mode === "home" &&
        experience.mode === "demo" &&
        experience.demoType === "home" &&
        role === "professional";

    const isBusinessMode =
        mode === "business" || isProfessionalHomeDemo;

    // --------------------------------------------------
    // ACCOUNT MENU — HOME WELLNESS / PROFESSIONAL
    // --------------------------------------------------

    const settingsItem =
        document.getElementById("userSettingsItem");

    const profileItem =
        document.getElementById("userProfileItem");

    const securityItem =
        document.getElementById("userSecurityItem");

    const isHomeWellnessMode =
        mode === "home" && !isProfessionalHomeDemo;

    if (settingsItem) {
        settingsItem.style.display =
            isHomeWellnessMode ? "flex" : "none";
    }

    if (profileItem) {
        profileItem.style.display =
            isHomeWellnessMode ? "none" : "flex";
    }

    if (securityItem) {
        securityItem.style.display =
            isHomeWellnessMode ? "none" : "flex";
    }

    const homeButton =
        document.getElementById("workspaceHomeButton");

    const businessButton =
        document.getElementById("workspaceBusinessButton");

    const homeWellnessButton =
        document.getElementById("workspaceHomeWellnessButton");

    const professionalDemoButton =
        document.getElementById("workspaceProfessionalDemoButton");

    // --------------------------------------------------
    // VISIBILITY
    // --------------------------------------------------

    const hasProfessionalAccess =
        role === "professional";

    const isHomeDemo =
        mode === "home" &&
        experience.mode === "demo" &&
        experience.demoType === "home";

    const isBusinessDemo =
        mode === "business" &&
        experience.mode === "demo" &&
        experience.demoType === "business";

    // Real Home Wellness button remains visible.
    if (homeWellnessButton) {
        homeWellnessButton.style.display = "";
    }

    // Professional Survey button remains visible.
    // Actual access is enforced separately.
    if (businessButton) {
        businessButton.style.display = "";
    }

    // Professional Assessments Demo button.
    if (professionalDemoButton) {
        professionalDemoButton.style.display =
            isBusinessMode ? "none" : "";
    }

    // Legacy Home button is only for Professional Home Demo.
    if (homeButton) {
        homeButton.style.display =
            isProfessionalHomeDemo ? "" : "none";
    }

    // --------------------------------------------------
    // ACTIVE STATE
    // --------------------------------------------------

    // Real Business Survey — active only in real Business mode.
    if (businessButton) {
        const active =
            mode === "business" &&
            !isBusinessDemo;

        businessButton.classList.toggle("active", active);
        businessButton.setAttribute("aria-pressed", String(active));
    }

    // Real Home Wellness — active only in real Home workspace.
    if (homeWellnessButton) {
        const active =
            mode === "home" &&
            !isHomeDemo &&
            !isBusinessDemo &&
            window.EMFHomeDemo !== true &&
            window.EMFBusinessDemo !== true &&
            window.EMFHomeEntrySelected !== "professional-demo";

        homeWellnessButton.classList.toggle("active", active);
        homeWellnessButton.setAttribute("aria-pressed", String(active));
    }

    // Real Home Wellness — inactive in either Explore Demo.
    if (homeWellnessButton) {
        const active =
            mode === "home" &&
            !isHomeDemo &&
            !isBusinessDemo &&
            window.EMFHomeDemo !== true &&
            window.EMFBusinessDemo !== true &&
            window.EMFHomeEntrySelected !== "professional-demo";

        homeWellnessButton.classList.toggle("active", active);
        homeWellnessButton.setAttribute(
            "aria-pressed",
            String(active)
        );
    }

    // Professional Assessments Demo.
    if (professionalDemoButton) {
        const active =
            mode === "home" &&
            window.EMFHomeEntrySelected === "professional-demo";

        professionalDemoButton.classList.toggle("active", active);
        professionalDemoButton.setAttribute(
            "aria-pressed",
            String(active)
        );
    }

    // ==================================================
    // CONTEXTUAL RETURN ACTION
    // ==================================================

    const returnAction =
        document.getElementById("contextualReturnButton");

    const returnLabel =
        document.getElementById("contextualReturnLabel");

    if (isBusinessDemo && role !== "professional") {
        if (returnAction) {
            returnAction.style.display = "block";
        }

        if (returnLabel) {
            returnLabel.textContent = "My Property";
        }
    } else {
        if (returnAction) {
            returnAction.style.display = "none";
        }
    }

    // ==================================================
    // ACTIVE PROJECT
    // ==================================================

    // ==================================================

    const activeProject =
        mode === "home"
            ? (
                AppState?.homeProject ||
                AppState?.project ||
                null
            )
            : (
                AppState?.project ||
                null
            );

    const isDemo =
        window.EMFWorkspaceExperience?.mode === "demo" &&
        (
            AppState?.project?.isDemo === true ||
            AppState?.project?.demo === true
        );

    const hasActiveProject =
        !!activeProject;

    // ==================================================
    // BUSINESS PROJECT — FROZEN ACCESS NOTICE
    // ==================================================

    const isFrozenBusinessProject =
        mode === "business" &&
        activeProject?.access_mode === "FROZEN_READ_ONLY";



    const businessFrozenNotice =
        document.getElementById("businessFrozenNotice");

    if (businessFrozenNotice) {
        businessFrozenNotice.hidden =
            !isFrozenBusinessProject;

        businessFrozenNotice.style.display =
            isFrozenBusinessProject ? "flex" : "none";
    }

    // FROZEN — DISABLE SAVE PROJECT
    const businessSaveProjectButton =
        document.getElementById("businessSaveProjectButton");

    if (businessSaveProjectButton) {
        businessSaveProjectButton.disabled =
            isFrozenBusinessProject;

        businessSaveProjectButton.title =
            isFrozenBusinessProject
                ? "This project is read-only."
                : "";
    }

    // ==================================================
    // PROJECT HEADER ACTIONS
    // ==================================================

    [
        "homeProjectRenameButton",
        "projectHeaderDeleteButton",
        "projectHeaderCloseButton"
    ].forEach(id => {
        const button = document.getElementById(id);

        if (button) {
            button.style.display =
                hasActiveProject ? "" : "none";
        }
    });

    const homeProjectDisplayName =
        document.getElementById(
            "homeProjectDisplayName"
        );

    if (homeProjectDisplayName) {

        const projectName =
            AppState?.project?.name ||
            AppState?.homeProject?.name ||
            "";

        homeProjectDisplayName.textContent =
            projectName.trim();

        homeProjectDisplayName.style.display =
            projectName.trim()
                ? "inline-flex"
                : "none";
    }


    const projectStartTitle =
        document.getElementById("projectStartTitle");

    const projectStartSubtitle =
        document.getElementById("projectStartSubtitle");

    if (projectStartTitle) {
        projectStartTitle.textContent =
            mode === "home"
                ? "My Home"
                : "Professional Property Survey";
    }

    if (projectStartSubtitle) {
        projectStartSubtitle.textContent =
            mode === "home"
                ? "Manage your property and start or open a Home Wellness Project to assess your EMF environment."
                : "Assess property environments, document EMF measurements, identify exposure concerns, and deliver professional reports to your clients.";
    }

    const projectStartNew =
        document.getElementById("projectStartNew");

    const projectStartOpen =
        document.getElementById("projectStartOpen");

    if (projectStartNew) {
        const strong = projectStartNew.querySelector("strong");
        const small = projectStartNew.querySelector("small");

        if (strong) {
            strong.textContent =
                mode === "home"
                    ? "Create Home Profile"
                    : "Create Professional Survey";
        }

        if (small) {
            small.textContent =
                mode === "home"
                    ? "Start exploring your home's environment."
                    : "Start a new professional property assessment.";
        }
    }

    if (projectStartOpen) {
        const strong = projectStartOpen.querySelector("strong");
        const small = projectStartOpen.querySelector("small");

        if (strong) {
            strong.textContent =
                mode === "home"
                    ? "Open Property"
                    : "Open Professional Project";
        }

        if (small) {
            small.textContent =
                mode === "home"
                    ? "Continue exploring your property."
                    : "Continue an existing professional assessment.";
        }
    }

    const projectStartIcon =
        document.getElementById("projectStartIcon");

    if (projectStartIcon) {

        projectStartIcon.src =
            mode === "home"
                ? "assets/icons/home-project-start.png"
                : "assets/icons/business-project-start.png";

        projectStartIcon.alt =
            mode === "home"
                ? "Home"
                : "Business";
    }

    // ==================================================
    // NO ACTIVE PROJECT — HIDE PROJECT WORKFLOW
    // ==================================================

    if (
        !hasActiveProject
    ) {

        // ----------------------------------------------
        // HOME WORKFLOW SECTIONS
        // ----------------------------------------------

        document
            .querySelectorAll(
                ".home-only.sectionBlock"
            )
            .forEach(
                el => {

                    el.style.display =
                        "none";
                }
            );


        // ----------------------------------------------
        // PLAN ACTIONS
        // ----------------------------------------------

        const homePlanActions =
            document.getElementById(
                "homePlanActions"
            );

        const businessPlanActions =
            document.getElementById(
                "businessPlanActions"
            );


        if (
            homePlanActions
        ) {

            homePlanActions.style.display =
                "none";
        }


        if (
            businessPlanActions
        ) {

            businessPlanActions.style.display =
                "none";
        }


        // ----------------------------------------------
        // CURRENT FLOOR CARD
        // ----------------------------------------------

        const homeCurrentFloorCard =
            document.getElementById(
                "homeCurrentFloorCard"
            );


        if (
            homeCurrentFloorCard
        ) {

            homeCurrentFloorCard.style.display =
                "none";
        }


        // ----------------------------------------------
        // EMPTY PLAN
        // ----------------------------------------------

        const homeEmptyPlanState =
            document.getElementById(
                "homeEmptyPlanState"
            );


        if (
            homeEmptyPlanState
        ) {

            homeEmptyPlanState.style.display =
                "none";
        }


        // ----------------------------------------------
        // WORKFLOW BARS
        // ----------------------------------------------

        if (
            homeWorkflowBar
        ) {

            homeWorkflowBar.style.display =
                "none";
        }


        if (
            businessWorkflowBar
        ) {

            businessWorkflowBar.style.display =
                "none";
        }


        // ----------------------------------------------
        // BUSINESS WORKFLOW
        // ----------------------------------------------

        const businessWorkflowSection =
            document.getElementById(
                "businessWorkflowSection"
            );


        if (
            businessWorkflowSection
        ) {

            businessWorkflowSection.style.display =
                "none";
        }


        // ----------------------------------------------
        // FLOOR TABS
        // ----------------------------------------------

        const homeFloorTabs =
            document.getElementById(
                "homeFloorTabs"
            );

        const businessFloorTabs =
            document.getElementById(
                "businessFloorTabs"
            );


        if (
            homeFloorTabs
        ) {

            homeFloorTabs.innerHTML =
                "";

            homeFloorTabs.style.display =
                "none";
        }


        if (
            businessFloorTabs
        ) {

            businessFloorTabs.innerHTML =
                "";

            businessFloorTabs.style.display =
                "none";
        }
    }

    // ==================================================
    // PROFESSIONAL DASHBOARD / PROJECT START SCREEN
    // ==================================================

    const professionalDashboard =
        document.getElementById("professionalDashboard");

    const projectStartScreen =
        document.getElementById("projectStartScreen");


    // ==================================================
    // MY WELLNESS DASHBOARD
    // ==================================================

    const myWellnessDashboard =
        document.getElementById("myWellnessDashboard");

    const homeSidebar =
        document.getElementById("panel");

    const myWellnessSidebar =
        document.getElementById("myWellnessSidebar");

    // Dashboard is shown ONLY when explicitly requested.
    if (mode !== "home") {
        window.myWellnessDashboardOpen = false;
    }


    const showMyWellnessDashboard =
        mode === "home" &&
        window.myWellnessDashboardOpen === true;

    if (myWellnessDashboard) {
        const startScreenIsVisible =
            mode === "home" &&
            projectStartScreen &&
            projectStartScreen.style.display !== "none" &&
            !projectStartScreen.hidden;

        const shouldShowDashboard =
            showMyWellnessDashboard && !startScreenIsVisible;

        myWellnessDashboard.style.display =
            shouldShowDashboard ? "block" : "none";

        myWellnessDashboard.hidden =
            !shouldShowDashboard;
    }

    // Hide Dashboard when the Home project start screen is active.
    if (
        mode === "home" &&
        projectStartScreen &&
        projectStartScreen.style.display !== "none" &&
        window.myWellnessDashboardOpen !== true &&
        myWellnessDashboard
    ) {
        myWellnessDashboard.style.display = "none";
        myWellnessDashboard.hidden = true;
    }

    // Dashboard sidebar vs project sidebar
    if (homeSidebar) {
        homeSidebar.classList.toggle(
            "my-wellness-sidebar-hidden",
            showMyWellnessDashboard
        );

        if (mode === "home" && !hasActiveProject && !showMyWellnessDashboard) {
            homeSidebar.style.display = "";
            homeSidebar.classList.remove("my-wellness-sidebar-hidden");
        }
    }

    if (myWellnessSidebar) {
        myWellnessSidebar.classList.toggle(
            "is-visible",
            showMyWellnessDashboard
        );
    }


    // MY_WELLNESS_DASHBOARD_LAYOUT_FIX
    const projectHeader = document.getElementById("projectHeader");
    const homeFloorTabsBar = document.getElementById("homeFloorTabsBar");
    const businessWorkspaceBody = document.querySelector(".business-workspace-body");

    if (projectHeader) {
        projectHeader.style.display =
            showMyWellnessDashboard ? "none" : "";
    }

    if (homeFloorTabsBar) {
        homeFloorTabsBar.style.display =
            showMyWellnessDashboard ? "none" : "";
    }

    if (businessWorkspaceBody) {
        businessWorkspaceBody.style.display =
            showMyWellnessDashboard ? "none" : "";
    }

    const canvasArea =
        document.querySelector(".canvas-area");

    if (canvasArea) {
        canvasArea.style.display =
            showMyWellnessDashboard ? "none" : "";
    }

    // END MY_WELLNESS_DASHBOARD_LAYOUT_FIX
    const activeProjectId =
        activeProject?.project_id ??
        activeProject?.projectId ??
        activeProject?.id ??
        null;

    const assessmentCanvasProjectId =
        window.professionalAssessmentCanvasProject?.project_id ??
        window.professionalAssessmentCanvasProject?.projectId ??
        window.professionalAssessmentCanvasProject?.id ??
        null;

    const isActiveAssessmentProject =
        activeProjectId != null &&
        assessmentCanvasProjectId != null &&
        String(activeProjectId) === String(assessmentCanvasProjectId);

    const isProfessionalAssessmentView =
        mode === "business" &&
        sessionStorage.getItem("requestedWorkspace") ===
        "professional-assessment" &&
        !!sessionStorage.getItem("professionalAssessmentContext") &&
        isActiveAssessmentProject;

    const isFrozenProfessionalProject =
        mode === "business" &&
        activeProject?.access_mode === "FROZEN_READ_ONLY" &&
        !!activeProject?.assessmentDatabaseId;

    // CANVAS NAVIGATION — BUSINESS SURVEY ONLY
    const canvasNavigation =
        document.getElementById("canvasNavigation");

    if (canvasNavigation) {
        const hasHomeFloorPlan =
            !!window.getCurrentFloor?.()?.image;

        const canvasArea =
            document.querySelector(".canvas-area");

        if (canvasArea) {
            canvasArea.classList.toggle(
                "home-guided-no-plan",
                mode === "home" && !hasHomeFloorPlan
            );
        }

        canvasNavigation.style.display =
            (mode === "business" || mode === "home") && hasActiveProject
                ? "flex"
                : "none";
    }

    // PROFESSIONAL ASSESSMENT ACCESS BADGE
    const professionalAssessmentAccessBadge =
        document.getElementById("professionalAssessmentAccessBadge");

    if (professionalAssessmentAccessBadge) {
        professionalAssessmentAccessBadge.textContent =
            isFrozenProfessionalProject ? "Expired · Frozen" : "Active";

        professionalAssessmentAccessBadge.style.background =
            isFrozenProfessionalProject ? "#fee2e2" : "#dcfce7";

        professionalAssessmentAccessBadge.style.color =
            isFrozenProfessionalProject ? "#b91c1c" : "#15803d";
    }
    // PROFESSIONAL ASSESSMENT SIDEBAR VISIBILITY
    const professionalAssessmentMenu =
        document.getElementById("professionalAssessmentSidebarMenu");

    const isProfessionalDashboard =
        mode === "business" &&
        role === "professional" &&
        options.forceProfessionalDashboard === true &&
        !isBusinessDemo &&
        !isProfessionalAssessmentView;

    if (professionalAssessmentMenu) {
        professionalAssessmentMenu.style.display =
            isProfessionalDashboard
                ? "none"
                : (isProfessionalAssessmentView && isDemo)
                    ? "none"
                    : (isProfessionalAssessmentView || isFrozenProfessionalProject)
                        ? "block"
                        : "none";
    }

    // FROZEN PROFESSIONAL PROJECT — LIMIT SIDEBAR ACTIONS
    const professionalNewAssessmentBtn =
        document.getElementById("professionalNewIndependentProjectBtn");

    const professionalSwitchProjectBtn =
        document.getElementById("professionalSwitchProjectBtn");

    if (professionalNewAssessmentBtn) {
        professionalNewAssessmentBtn.style.display =
            isFrozenProfessionalProject ? "none" : "";
    }

    if (professionalSwitchProjectBtn) {
        professionalSwitchProjectBtn.style.display =
            isFrozenProfessionalProject ? "none" : "";
    }

    const professionalRightSidebar =
        document.getElementById("professionalRightSidebar");

    const hasFloorPlan =
        !!window.getCurrentFloor?.()?.image;

    if (professionalRightSidebar) {
        professionalRightSidebar.style.display =
            (mode === "business" &&
                hasFloorPlan &&
                (isProfessionalAssessmentView ||
                    isFrozenProfessionalProject ||
                    window.EMFProductContext?.account?.role === "professional"))
                ? "flex"
                : "none";
    }

    // Client Home Assessment – visual distinction for Map Layers
    const isClientHomeAssessment =
        isProfessionalAssessmentView &&
        window.professionalAssessmentData?.assessment_mode === "existing_home";

    document.body.classList.toggle(
        "client-home-assessment",
        isClientHomeAssessment
    );

    // Remove Map Layers de-emphasis when professional
    // starts using an assessment workflow tool.
    if (!window.clientHomeWorkflowClickBound) {

        document.addEventListener("click", event => {

            const workflowButton = event.target.closest(
                "#btnDrawRooms, " +
                "#btnGenerateGrid, " +
                "#btnAddZone, " +
                "#btnStartMeasure, " +
                "#btnStartZoneMeasure, " +
                "#btnAddSources"
            );

            if (!workflowButton) return;

            if (
                document.body.classList.contains(
                    "client-home-assessment"
                )
            ) {
                document.body.classList.remove(
                    "client-home-assessment"
                );
            }

        }, true);

        window.clientHomeWorkflowClickBound = true;
    }

    const forceProfessionalDashboard =
        options.forceProfessionalDashboard === true &&
        role === "professional";

    const showProfessionalDashboard =
        mode === "business" &&
        role === "professional" &&
        forceProfessionalDashboard &&
        !isBusinessDemo &&
        !isProfessionalAssessmentView;





    const showBusinessProjectControls =
        mode === "business" &&
        hasActiveProject &&
        !showProfessionalDashboard &&
        !isProfessionalAssessmentView;

    if (businessWorkflowBar) {
        businessWorkflowBar.style.display =
            showBusinessProjectControls ? "" : "none";
    }



    // BUSINESS HEADER META — hide when no Business project is open
    const businessHeaderMeta = document.querySelector(
        "#projectHeader > .project-meta"
    );

    if (businessHeaderMeta) {

        if (mode === "business" && !hasActiveProject) {
            businessHeaderMeta.style.setProperty(
                "display",
                "none",
                "important"
            );
        } else {
            businessHeaderMeta.style.removeProperty("display");
        }
    }


    // PROFESSIONAL DASHBOARD
    if (professionalDashboard) {
        professionalDashboard.style.display =
            showProfessionalDashboard ? "block" : "none";
    }

    document.body.classList.toggle(
        "professional-dashboard-open",
        showProfessionalDashboard
    );


    const businessFloorHeaderControl =
        document.getElementById("businessFloorHeaderControl");

    if (businessFloorHeaderControl) {
        businessFloorHeaderControl.style.setProperty(
            "display",
            showProfessionalDashboard ? "none" : "flex",
            "important"
        );
    }

    // PROFESSIONAL SIDEBAR MENU VISIBILITY
    const professionalSidebarMenu =
        document.getElementById("professionalSidebarMenu");

    if (professionalSidebarMenu) {
        professionalSidebarMenu.style.display =
            showProfessionalDashboard ? "block" : "none";
    }


    const dashboardNavButton =
        document.getElementById("btnOpenProfessionalDashboard");

    if (dashboardNavButton) {
        dashboardNavButton.style.display =
            mode === "business" &&
                role === "professional" &&
                !showProfessionalDashboard &&
                !isBusinessDemo &&
                !isProfessionalAssessmentView
                ? "flex"
                : "none";
    }


    // PROFESSIONAL DASHBOARD — DEMO FEEDBACK VISIBILITY
    const professionalDemoFeedbackSection =
        document.getElementById("professionalDemoFeedbackSection");

    if (professionalDemoFeedbackSection) {
        professionalDemoFeedbackSection.style.display =
            mode === "business" &&
                role === "professional" &&
                !hasActiveProject &&
                !isBusinessDemo &&
                !isProfessionalAssessmentView &&
                options.showProjectStart !== true
                ? "none"
                : "";
    }

    window.updateProjectWorkspaceTitle?.();
    // PROJECT START SCREEN
    if (projectStartScreen) {
        projectStartScreen.style.display =
            !hasActiveProject &&
                !showMyWellnessDashboard &&
                (!showProfessionalDashboard || options.showProjectStart === true)
                ? "flex"
                : "none";
    }

    const backToProfessionalDashboard =
        document.getElementById("btnBackToProfessionalDashboard");

    if (backToProfessionalDashboard) {
        backToProfessionalDashboard.style.display =
            mode === "business" &&
                role === "professional" &&
                !hasActiveProject &&
                !showProfessionalDashboard
                ? "block"
                : "none";
    }

    const businessProjectActions =
        document.getElementById("businessProjectActions");

    // BUSINESS PROJECT ACTIONS IN SIDEBAR
    if (businessProjectActions) {
        const isProfessionalAssessmentDemo =
            isProfessionalAssessmentView && isDemo;

        businessProjectActions.style.display =
            isProfessionalAssessmentDemo
                ? "block"
                : (
                    showProfessionalDashboard ||
                        isProfessionalAssessmentView ||
                        isFrozenProfessionalProject
                        ? "none"
                        : ""
                );
    }

    // BUSINESS OUTPUT ACTIONS
    const businessOutputActions =
        document.getElementById("businessOutputActions");

    if (businessOutputActions) {
        businessOutputActions.style.display =
            showProfessionalDashboard ? "none" : "";
    }

    // BUSINESS MEASUREMENT CONTROLS
    const businessProjectToggles =
        document.getElementById("businessProjectToggles");

    if (businessProjectToggles) {
        businessProjectToggles.style.display =
            showProfessionalDashboard
                ? "none"
                : (
                    mode === "business" &&
                        hasActiveProject &&
                        window.EMFHomeDemo !== true
                        ? "flex"
                        : "none"
                );


    }

    // BUSINESS WORKSPACE CANVAS

    if (businessWorkspaceBody) {
        businessWorkspaceBody.style.display =
            showProfessionalDashboard ? "none" : "";
    }


    const projectMeta =
        document.querySelector("#projectHeader .project-meta");

    if (projectMeta) {
        const hideBusinessMeta =
            mode === "business" && !hasActiveProject;

        projectMeta.style.display =
            (showProfessionalDashboard || hideBusinessMeta)
                ? "none"
                : "";
    }

    // ==================================================
    // HEADER TITLE
    // ==================================================

    const projectTitle =
        document.querySelector(
            ".project-title"
        );


    if (
        projectTitle
    ) {

        const workspaceName =
            projectTitle.querySelector(
                ".project-workspace-name"
            );

        const projectDisplayName =
            projectTitle.querySelector(
                "#homeProjectDisplayName"
            );


        // ==================================================
        // WORKSPACE TITLE
        // ==================================================
        if (
            workspaceName
        ) {

            workspaceName.textContent =
                mode === "home"

                    ? (
                        hasActiveProject
                            ? "🏠 My Home Project"
                            : "🏠 Home Wellness"
                    )

                    : (
                        isDemo
                            ? "🏢 Professional Assessment"
                            : (
                                hasActiveProject
                                    ? "🏢 Business Project"
                                    : "🏢 Business Survey"
                            )
                    );
        }


        // ==================================================
        // PROJECT NAME
        // ==================================================

        if (
            projectDisplayName
        ) {

            const activeProjectName =
                mode === "home"

                    ? (
                        AppState?.project?.name ||
                        AppState?.homeProject?.name ||
                        ""
                    )

                    : (
                        AppState?.project?.name ||
                        AppState?.businessProject?.name ||
                        ""
                    );


            const cleanName =
                String(
                    activeProjectName
                ).trim();


            projectDisplayName.textContent =
                cleanName;


            projectDisplayName.style.display =
                cleanName
                    ? "inline-flex"
                    : "none";
        }
    }

    // ==================================================
    // DROPDOWN LABEL
    // ==================================================

    const workspaceLabel =
        document.getElementById(
            "workspaceLabel"
        );

    if (
        workspaceLabel
    ) {

        workspaceLabel.innerText =
            mode === "home"
                ? "🏠 Home Wellness"
                : "🏢 Business Survey";

    }


    // ==================================================
    // HOME / BUSINESS GENERIC BLOCKS
    // ==================================================

    document
        .querySelectorAll(".home-only")
        .forEach(el => {

            // Settings visibility is controlled separately.
            if (el.id === "homeSettingsView") {
                return;
            }

            if (
                el.id === "propertyHealthDashboardView" ||
                el.id === "myWellnessDashboard"
            ) {
                el.style.display = "none";
                el.hidden = true;
                return;
            }

            const experience = window.AppState?.workspaceExperience;

            const isHomeDemo =
                experience?.mode === "demo" &&
                experience?.demoType === "home";

            el.style.display =
                mode === "home" && !isHomeDemo
                    ? "block"
                    : "none";
        });


    document
        .querySelectorAll(
            ".business-only"
        )
        .forEach(
            el => {

                el.style.display =
                    mode === "business"
                        ? ""
                        : "none";
            }
        );


    // ==================================================
    // 🔥 PLAN ACTIONS
    // ==================================================
    //
    // IMPORTANT:
    //
    // These are controlled separately from the generic
    // home-only / business-only blocks.
    //
    // HOME:
    //
    //     active project
    //         → homePlanActions visible
    //
    //     no project
    //         → hidden
    //
    // BUSINESS:
    //
    //     active project
    //         → businessPlanActions visible
    //
    //     no project
    //         → hidden
    //
    // NEVER SHOW BOTH.
    //
    // ==================================================

    const homePlanActions =
        document.getElementById(
            "homePlanActions"
        );


    const businessPlanActions =
        document.getElementById(
            "businessPlanActions"
        );


    if (
        homePlanActions
    ) {

        homePlanActions.style.display =
            (
                mode === "home" &&
                hasActiveProject
            )
                ? "block"
                : "none";
    }



    if (businessPlanActions) {
        const activeFloor =
            typeof getCurrentFloor === "function"
                ? getCurrentFloor()
                : null;

        const scaleConfirmed =
            activeFloor?.scaleConfirmed === true;

        businessPlanActions.style.display =
            mode === "business" &&
                hasActiveProject &&
                !scaleConfirmed
                ? "block"
                : "none";
    }



    console.error(
        "🔥 PLAN ACTION VISIBILITY",
        {
            mode,
            hasActiveProject,

            homePlanActions:
                homePlanActions
                    ? getComputedStyle(
                        homePlanActions
                    ).display
                    : "NOT FOUND",

            businessPlanActions:
                businessPlanActions
                    ? getComputedStyle(
                        businessPlanActions
                    ).display
                    : "NOT FOUND"
        }
    );


    // ==================================================
    // BUSINESS WORKFLOW SECTION
    // ==================================================

    const businessWorkflowSection =
        document.getElementById(
            "businessWorkflowSection"
        );


    if (businessWorkflowSection) {

        businessWorkflowSection.style.display =
            (
                mode === "business" &&
                hasActiveProject
            )
                ? "block"
                : "none";

        businessWorkflowSection.classList.toggle(
            "frozen-professional-workflow",
            isFrozenBusinessProject
        );
    }


    // ==================================================
    // FROZEN — DISABLE CANVAS EDITING TOOLS
    // ==================================================

    [
        "canvasSelectTool",
        "canvasPanTool"
    ].forEach(id => {

        const button =
            document.getElementById(id);

        if (button) {
            button.classList.toggle(
                "frozen-professional-workflow",
                isFrozenBusinessProject
            );
        }
    });

    [
        "businessFloorHeaderControl",
        "businessFloorTabs"
    ].forEach(id => {

        const element =
            document.getElementById(id);

        if (element) {
            element.classList.toggle(
                "frozen-professional-workflow",
                isFrozenBusinessProject
            );
        }
    });


    // ==================================================
    // FROZEN — LOCK ROOM ACTIONS
    // ==================================================

    const roomStatusPanel =
        document.getElementById("roomStatus");

    if (roomStatusPanel) {
        roomStatusPanel.classList.toggle(
            "frozen-professional-room-actions",
            isFrozenBusinessProject
        );
    }

    // ==================================================
    // HOME WORKFLOW BAR
    // ==================================================

    if (
        homeWorkflowBar
    ) {

        homeWorkflowBar.style.display =
            (
                mode === "home" &&
                hasActiveProject
            )
                ? "flex"
                : "none";
    }


    // ==================================================
    // BUSINESS WORKFLOW BAR
    // ==================================================

    if (
        businessWorkflowBar
    ) {

        businessWorkflowBar.style.display =
            (
                mode === "business" &&
                hasActiveProject
            )
                ? "flex"
                : "none";
    }


    // ==================================================
    // HOME CURRENT FLOOR CARD
    // ==================================================

    const homeCurrentFloorCard =
        document.getElementById(
            "homeCurrentFloorCard"
        );


    if (
        homeCurrentFloorCard
    ) {

        homeCurrentFloorCard.style.display =
            (
                mode === "home" &&
                hasActiveProject
            )
                ? ""
                : "none";
    }


    // ==================================================
    // HOME EMPTY PLAN STATE
    // ==================================================
    //
    // The empty plan card only makes sense when a Home
    // project actually exists.
    //
    // updateHomeEmptyPlanState() handles whether the
    // current Home floor has an image.
    //
    // ==================================================

    if (
        mode === "home" &&
        hasActiveProject
    ) {

        updateHomeEmptyPlanState?.();

    }

    else {

        const homeEmptyPlanState =
            document.getElementById(
                "homeEmptyPlanState"
            );


        if (
            homeEmptyPlanState
        ) {

            homeEmptyPlanState.style.display =
                "none";
        }
    }

    // ==================================================
    // BUSINESS EMPTY PLAN STATE
    // ==================================================
    if (
        mode === "business"
    ) {

        updateBusinessEmptyPlanState?.();

    }

    else {

        const businessEmptyPlanState =
            document.getElementById(
                "businessEmptyPlanState"
            );


        if (
            businessEmptyPlanState
        ) {

            businessEmptyPlanState.style.display =
                "none";
        }
    }


    // ==================================================
    // HOME SESSIONS HIDE
    // ==================================================

    const sessionCount =
        document.getElementById(
            "projectSessionCount"
        );


    if (
        sessionCount
    ) {

        const stats =
            sessionCount.parentElement;


        if (
            stats
        ) {

            stats.style.display =
                mode === "home"
                    ? "none"
                    : "";
        }
    }


    // ==================================================
    // FLOOR TABS
    // ==================================================

    const homeFloorTabs =
        document.getElementById(
            "homeFloorTabs"
        );


    const businessFloorTabs =
        document.getElementById(
            "businessFloorTabs"
        );


    if (
        homeFloorTabs
    ) {

        homeFloorTabs.style.display =
            (
                mode === "home" &&
                hasActiveProject
            )
                ? "flex"
                : "none";
    }


    if (
        businessFloorTabs
    ) {

        businessFloorTabs.style.display =
            (
                mode === "business" &&
                hasActiveProject
            )
                ? "flex"
                : "none";
    }

    const businessFloorTabsBar =
        document.getElementById("businessFloorTabsBar");

    if (businessFloorTabsBar) {
        businessFloorTabsBar.style.display =
            mode === "business" && hasActiveProject
                ? ""
                : "none";
    }

    // ==================================================
    // NO ACTIVE PROJECT
    // ==================================================
    //
    // New Project / Open Project screen.
    //
    // No Plan
    // No Floor
    // No Workflow
    //
    // ==================================================

    if (
        !hasActiveProject
    ) {

        // ----------------------------------------------
        // PLAN ACTIONS
        // ----------------------------------------------

        if (
            homePlanActions
        ) {

            homePlanActions.style.display =
                "none";
        }


        if (
            businessPlanActions
        ) {

            businessPlanActions.style.display =
                "none";
        }


        // ----------------------------------------------
        // CURRENT FLOOR
        // ----------------------------------------------

        if (
            homeCurrentFloorCard
        ) {

            homeCurrentFloorCard.innerHTML =
                "";

            homeCurrentFloorCard.style.display =
                "none";
        }


        // ----------------------------------------------
        // WORKFLOW
        // ----------------------------------------------

        if (
            homeWorkflowBar
        ) {

            homeWorkflowBar.style.display =
                "none";
        }


        if (
            businessWorkflowBar
        ) {

            businessWorkflowBar.style.display =
                "none";
        }


        // ----------------------------------------------
        // BUSINESS WORKFLOW
        // ----------------------------------------------

        if (
            businessWorkflowSection
        ) {

            businessWorkflowSection.style.display =
                "none";
        }


        // ----------------------------------------------
        // EMPTY PLAN
        // ----------------------------------------------

        const homeEmptyPlanState =
            document.getElementById(
                "homeEmptyPlanState"
            );


        if (
            homeEmptyPlanState
        ) {

            homeEmptyPlanState.style.display =
                "none";
        }


        // ----------------------------------------------
        // FLOOR TABS
        // ----------------------------------------------

        if (
            homeFloorTabs
        ) {

            homeFloorTabs.innerHTML =
                "";

            homeFloorTabs.style.display =
                "none";
        }


        if (
            businessFloorTabs
        ) {

            businessFloorTabs.innerHTML =
                "";

            businessFloorTabs.style.display =
                "none";
        }
    }


    // ==================================================
    // DEBUG
    // ==================================================

    console.error(
        "🔥🔥 FINAL WORKSPACE UI",
        {
            mode,

            hasActiveProject,

            homePlanVisible:
                homePlanActions
                    ? getComputedStyle(
                        homePlanActions
                    ).display
                    : null,

            businessPlanVisible:
                businessPlanActions
                    ? getComputedStyle(
                        businessPlanActions
                    ).display
                    : null,

            homeWorkflowVisible:
                homeWorkflowBar
                    ? getComputedStyle(
                        homeWorkflowBar
                    ).display
                    : null,

            businessWorkflowVisible:
                businessWorkflowBar
                    ? getComputedStyle(
                        businessWorkflowBar
                    ).display
                    : null
        }
    );


    // ==================================================
    // RESIZE / RENDER
    // ==================================================

    requestAnimationFrame(
        () => {

            requestAnimationFrame(
                () => {

                    console.error(
                        "🔥🔥🔥 FINAL MODE LAYOUT BEFORE RESIZE",
                        {
                            mode,

                            canvasArea:
                                document
                                    .querySelector(
                                        ".canvas-area"
                                    )
                                    ?.getBoundingClientRect(),

                            canvasWrap:
                                document
                                    .getElementById(
                                        "canvasWrap"
                                    )
                                    ?.getBoundingClientRect(),

                            mainContent:
                                document
                                    .querySelector(
                                        ".main-content"
                                    )
                                    ?.getBoundingClientRect()
                        }
                    );


                    resizeCanvasSafe?.();

                    requestRender?.();

                }
            );
        }
    );


    requestRender?.();

    if (typeof updateWorkspaceMenuState === "function") {
        updateWorkspaceMenuState();
    }

    updateProfessionalContactsMenu();

    document.documentElement.classList.add(
        "workspace-mode-ready"
    );


    // Hide project information row when no Business project is open
    // or in Explore Professional Assessments DEMO.
    const professionalDemoActive =
        window.EMFHomeEntrySelected === "professional-demo";

    const finalBusinessMeta =
        document.querySelector("#projectHeader > .project-meta");

    if (finalBusinessMeta) {
        const hideMeta =
            professionalDemoActive ||
            (mode === "business" && !hasActiveProject);

        if (hideMeta) {
            finalBusinessMeta.style.setProperty(
                "display",
                "none",
                "important"
            );
        } else {
            finalBusinessMeta.style.removeProperty("display");
        }
    }
}



async function openHomeWorkspaceStart() {

    // If a Home project is already active, return to it
    // instead of showing the New/Open Property start screen.
    const existingHomeProject =
        window.AppState?.homeProject ||
        (
            window.AppMode?.current === "home"
                ? window.AppState?.project
                : null
        );

    if (existingHomeProject) {
        await window.returnToHomeWorkspace();
        return;
    }

    window.myWellnessDashboardOpen = false;

    if (window.AppMode?.current !== "home") {
        await window.setAppMode("home");
    }

    // ==================================================
    // HOME START SCREEN
    // ==================================================

    const dashboard =
        document.getElementById("myWellnessDashboard");

    const startScreen =
        document.getElementById("projectStartScreen");

    if (dashboard) {
        dashboard.style.display = "none";
        dashboard.hidden = true;
    }

    if (startScreen) {
        startScreen.hidden = false;
        startScreen.style.display = "flex";
    }

    // ==================================================
    // HIDE PROJECT HEADER
    // ==================================================

    const projectHeader =
        document.getElementById("projectHeader");

    const projectMeta =
        document.querySelector("#projectHeader .project-meta");

    const projectWorkspaceTitle =
        document.getElementById("projectWorkspaceTitle");

    if (projectMeta) {
        projectMeta.style.display = "none";
    }

    if (projectWorkspaceTitle) {
        projectWorkspaceTitle.textContent = "Wellness Project";
    }

    // ==================================================
    // HIDE PROJECT WORKSPACE
    // ==================================================

    const homeFloorTabsBar =
        document.getElementById("homeFloorTabsBar");

    const canvasArea =
        document.querySelector(".canvas-area");

    const businessWorkspaceBody =
        document.querySelector(".business-workspace-body");

    if (homeFloorTabsBar) {
        homeFloorTabsBar.style.display = "none";
    }

    if (canvasArea) {
        canvasArea.style.display = "none";
    }
    if (businessWorkspaceBody) {
        businessWorkspaceBody.style.display = "flex";
    }

    // ==================================================
    // HIDE PROJECT SIDEBARS
    // ==================================================

    const homeSidebar =
        document.getElementById("panel");

    const myWellnessSidebar =
        document.getElementById("myWellnessSidebar");

    if (homeSidebar) {
        homeSidebar.style.display = "";
        homeSidebar.classList.remove("my-wellness-sidebar-hidden");
    }

    if (myWellnessSidebar) {
        myWellnessSidebar.classList.remove("is-visible");
    }

    // ==================================================
    // DEBUG
    // ==================================================

    console.log("[HOME START SCREEN]", {
        mode: window.AppMode?.current,
        dashboardHidden: dashboard
            ? getComputedStyle(dashboard).display === "none"
            : null,
        startScreenDisplay: startScreen
            ? getComputedStyle(startScreen).display
            : null,
        projectHeaderHidden: projectHeader
            ? getComputedStyle(projectHeader).display === "none"
            : null,
        canvasHidden: canvasArea
            ? getComputedStyle(canvasArea).display === "none"
            : null,
        workspaceHidden: businessWorkspaceBody
            ? getComputedStyle(businessWorkspaceBody).display === "none"
            : null
    });
}


async function openHomeNewProjectStart() {
    window.myWellnessDashboardOpen = false;

    const dashboard =
        document.getElementById("myWellnessDashboard");

    if (dashboard) {
        dashboard.style.display = "none";
        dashboard.hidden = true;
    }

    // Show the existing Home Wellness start screen
    // without clearing or changing the saved project.
    const startScreen =
        document.getElementById("projectStartScreen");

    if (startScreen) {
        startScreen.hidden = false;
        startScreen.style.display = "flex";
    }

    const projectMeta =
        document.querySelector("#projectHeader .project-meta");

    if (projectMeta) {
        projectMeta.style.display = "none";
    }

    const projectWorkspaceTitle =
        document.getElementById("projectWorkspaceTitle");

    if (projectWorkspaceTitle) {
        projectWorkspaceTitle.textContent = "Wellness Project";
    }

    const homeFloorTabsBar =
        document.getElementById("homeFloorTabsBar");

    const canvasArea =
        document.querySelector(".canvas-area");

    if (homeFloorTabsBar) {
        homeFloorTabsBar.style.display = "none";
    }

    if (canvasArea) {
        canvasArea.style.display = "none";
    }
}

window.openHomeNewProjectStart = openHomeNewProjectStart;



async function openMyWellnessDashboard() {
    const experience = window.AppState?.workspaceExperience;

    // Home Demo mode must not open the personal dashboard.
    if (
        experience?.mode === "demo" &&
        experience?.demoType === "home"
    ) {
        const button = document.getElementById(
            "btnOpenMyWellnessDashboard"
        );

        if (button) {
            button.style.display = "none";
        }

        return;
    }

    // Ensure Home Wellness mode is active.
    if (window.AppMode?.current !== "home") {
        await window.setAppMode("home");
    }

    window.myWellnessDashboardOpen = true;

    // Restore My Wellness Dashboard navigation outside Professional Demo.
    const dashboardButton =
        document.getElementById("btnOpenMyWellnessDashboard");

    if (dashboardButton) {
        dashboardButton.style.display = "";
    }

    // Hide the Professional Preview / demo workspace in My Wellness Dashboard.
    const homeDemoWorkspace =
        document.getElementById("homeDemoWorkspace");

    if (homeDemoWorkspace) {
        homeDemoWorkspace.style.display = "none";
    }

    // Hide the Professional Preview banner in My Wellness Dashboard.
    document.querySelectorAll(".hd-demo-banner").forEach(banner => {
        banner.style.display = "none";
    });

    const dashboard = document.getElementById("myWellnessDashboard");
    const startScreen = document.getElementById("projectStartScreen");
    const projectHeader = document.getElementById("projectHeader");
    const projectMeta = document.querySelector(
        "#projectHeader .project-meta"
    );
    const projectTitle = document.getElementById("projectWorkspaceTitle");
    const homeFloorTabs = document.getElementById("homeFloorTabsBar");
    const canvasArea = document.querySelector(".canvas-area");
    const businessBody = document.querySelector(".business-workspace-body");
    const homeSidebar = document.getElementById("panel");
    const wellnessSidebar = document.getElementById("myWellnessSidebar");

    if (dashboard) {
        dashboard.hidden = false;
        dashboard.style.display = "";
    }

    if (startScreen) {
        startScreen.hidden = false;
        startScreen.style.display = "none";
    }

    if (projectHeader) {
        projectHeader.style.display = "";
    }

    if (projectMeta) {
        projectMeta.style.display = "none";
    }

    if (projectTitle) {
        projectTitle.textContent = "My Wellness Dashboard";
    }

    if (homeFloorTabs) {
        homeFloorTabs.style.display = "none";
    }

    if (canvasArea) {
        canvasArea.style.display = "none";
    }

    if (businessBody) {
        businessBody.style.display = "none";
    }

    if (homeSidebar) {
        homeSidebar.classList.add("my-wellness-sidebar-hidden");
    }

    if (wellnessSidebar) {
        wellnessSidebar.classList.add("is-visible");
    }

    document.querySelectorAll("[data-home-nav]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.homeNav === "home"
        );
    });

    if (typeof window.loadHomeWellnessRecentProjects === "function") {
        await window.loadHomeWellnessRecentProjects();
    }
}

window.openMyWellnessDashboard = openMyWellnessDashboard;



// ==================================================
// CONTEXTUAL RETURN — PRIMARY WORKSPACE
// ==================================================
async function returnToPrimaryWorkspace() {

    const mode =
        window.AppMode?.current || "home";

    const role =
        window.EMFProductContext?.account?.role ||
        "user";

    console.log(
        "↩ RETURN TO PRIMARY WORKSPACE",
        {
            mode,
            role
        }
    );

    // ==================================================
    // PROFESSIONAL — HOME DEMO → BUSINESS WORKSPACE
    // ==================================================
    if (
        mode === "home" &&
        role === "professional"
    ) {

        console.log(
            "→ PROFESSIONAL — HOME DEMO → BUSINESS"
        );

        await setAppMode("business");

        updateProjectHeader?.();
        updateWorkspaceUI?.();

        closeWorkspaceMenu?.();

        return;
    }

    // ==================================================
    // HOME USER
    // Business Demo → Home Workspace
    // ==================================================
    if (
        mode === "business" &&
        role !== "professional"
    ) {

        console.log(
            "↩ HOME USER — BUSINESS DEMO → HOME"
        );

        await setAppMode("home");

        updateProjectHeader?.();
        updateWorkspaceUI?.();

        closeWorkspaceMenu?.();

        return;
    }

    // ==================================================
    // NO CONTEXTUAL RETURN REQUIRED
    // ==================================================
    console.log(
        "↩ RETURN TO PRIMARY WORKSPACE — NO ACTION",
        {
            mode,
            role
        }
    );
}

window.returnToPrimaryWorkspace =
    returnToPrimaryWorkspace;

function clearBusinessVisuals() {

    const floor =
        getCurrentFloor?.();

    if (!floor) {
        return;
    }

    // 🔥 hide business overlays

    console.error(
        "clearBusinessVisuals CALLED"
    );

    // floor.rooms = [];

    requestRender?.();
}

// =====================
// 🔥 UPDATE UI
// =====================

function updateModeUI() {

    console.log(
        "OLD updateModeUI DISABLED"
    );

    return;
}

// =====================
// 🔥 UPDATE GUIDE
// =====================

function updateAppGuideText() {

    const el =
        document.getElementById(
            "guideText"
        );

    if (!el) {
        return;
    }


    // =====================
    // 🔥 HOME MODE
    // =====================

    if (isHomeMode()) {

        // =====================
        // 🔥 WORKSPACE
        // =====================

        const mode =
            window.AppMode?.current || "home";

        const workspace =
            window.workspaceState?.[mode];

        // =====================
        // 🔥 PLAN
        // =====================

        if (!workspace?.planImage) {

            el.innerHTML =
                "📐 Upload your floor plan";

            return;
        }

        // =====================
        // 🔥 ROOMS
        // =====================

        const roomCount =

            window.roomTool?.rooms
                ?.length || 0;

        if (roomCount === 0) {

            el.innerHTML =

                "🟦 Draw your rooms";

            return;
        }

        // =====================
        // 🔥 OBJECTS
        // =====================

        const objectCount =

            window.objectTool?.objects
                ?.length || 0;

        if (objectCount === 0) {

            el.innerHTML =

                "🛏 Add wellness objects";

            return;
        }

        // =====================
        // 🔥 DONE
        // =====================

        el.innerHTML =

            "✨ View your wellness insights";
    }

    // =====================
    // 🔥 BUSINESS MODE
    // =====================

    else {

        el.innerHTML =

            "Advanced assessment tools enabled";
    }
}

// =====================
// 🔥 UPDATE WELLNESS
// =====================
function updateWellnessCard() {

    const card =
        document.getElementById(
            "wellnessCard"
        );

    if (!card) {
        return;
    }

    // =====================================================
    // PROPERTY
    // =====================================================

    const propertyValue =
        card.querySelector(
            ".property-record-item:nth-child(1) .property-record-value"
        );

    const propertyName =
        window.AppState?.homeProject?.name ||
        window.AppState?.project?.name ||
        window.homeProjectDisplayName ||
        "My Property";

    if (propertyValue) {
        propertyValue.textContent =
            propertyName;
    }


    // =====================================================
    // ENVIRONMENT
    // =====================================================

    const environmentValue =
        card.querySelector(
            ".property-record-item:nth-child(2) .property-record-value"
        );

    const indoorSources =
        window.AppState?.homeProject?.indoorSources ||
        window.AppState?.project?.indoorSources ||
        window.indoorSources ||
        [];

    const outdoorSources =
        window.AppState?.homeProject?.outdoorSources ||
        window.AppState?.project?.outdoorSources ||
        window.outdoorSources ||
        [];

    const indoorCount =
        Array.isArray(indoorSources)
            ? indoorSources.length
            : 0;

    const outdoorCount =
        Array.isArray(outdoorSources)
            ? outdoorSources.length
            : 0;

    const sourceCount =
        indoorCount +
        outdoorCount;




    // =====================================================
    // LIFESTYLE
    // =====================================================

    const lifestyleValue =
        card.querySelector(
            ".property-record-item:nth-child(3) .property-record-value"
        );

    const lifestyleAreas =
        window.AppState?.homeProject?.lifestyleAreas ||
        window.AppState?.project?.lifestyleAreas ||
        window.lifestyleAreas ||
        [];

    const lifestyleCount =
        Array.isArray(lifestyleAreas)
            ? lifestyleAreas.length
            : 0;

    if (lifestyleValue) {

        if (lifestyleCount === 0) {

            lifestyleValue.textContent =
                "Living areas not yet added";

        } else if (lifestyleCount === 1) {

            lifestyleValue.textContent =
                "1 living area added";

        } else {

            lifestyleValue.textContent =
                lifestyleCount +
                " living areas added";
        }
    }


    // =====================================================
    // ASSESSMENT
    // =====================================================

    const assessmentValue =
        card.querySelector(
            ".property-record-item:nth-child(4) .property-record-value"
        );

    if (assessmentValue) {

        assessmentValue.textContent =
            "Initial Home Assessment";
    }


    // =====================================================
    // STATUS
    // =====================================================

    const statusValue =
        card.querySelector(
            ".property-record-status-value"
        );

    if (statusValue) {

        let status =
            "Initial record created";

        if (
            sourceCount > 0 ||
            lifestyleCount > 0
        ) {

            status =
                "Property profile in progress";
        }

        statusValue.textContent =
            status;
    }


    // =====================================================
    // CARD VISIBILITY
    // =====================================================

    card.style.display =
        "block";
}

// ============================================================
// PROPERTY HEALTH RECORD
// ============================================================

function openPropertyHealthRecord() {

    // Open the Property Health Dashboard directly.
    if (typeof window.openPropertyHealthDashboard === "function") {
        window.openPropertyHealthDashboard();
        return;
    }

    const modal =
        document.getElementById(
            "propertyHealthRecordModal"
        );

    if (!modal) {
        console.warn(
            "[PHR] propertyHealthRecordModal not found"
        );
        return;
    }

    const state = window.AppState || {};

    const projectContext =
        (
            window.AppMode?.current === "home"
                ? state.homeProject || state.project
                : state.project || state.homeProject
        ) || {};

    const property = {
        ...projectContext,
        ...(state.property || {})
    };

    const rawPropertyName =
        property.name ||
        window.homeProjectDisplayName ||
        "My Property";

    const propertyName =
        typeof rawPropertyName === "string"
            ? rawPropertyName
            : rawPropertyName?.textContent?.trim() ||
            "My Property";

    const propertyTitle =
        document.getElementById(
            "propertyHealthRecordModalTitle"
        );

    if (propertyTitle) {
        propertyTitle.textContent =
            propertyName;
    }

    // --------------------------------------------------------
    // PROPERTY DETAILS
    // --------------------------------------------------------

    const propertyTypeElement =
        document.getElementById(
            "propertyHealthRecordPropertyType"
        );

    if (propertyTypeElement) {

        const propertyTypeLabels = {
            apartment: "Apartment",
            house: "House",
            office: "Office",
            other: "Other"
        };

        const propertyType =
            propertyTypeLabels[
            String(
                property.propertyType || ""
            ).toLowerCase()
            ] ||
            property.propertyType ||
            "Property";

        propertyTypeElement.textContent =
            propertyType;
    }


    const addressElement =
        document.getElementById(
            "propertyHealthRecordAddress"
        );

    if (addressElement) {

        const addressParts = [
            property.address,
            property.houseNumber,
            property.unit
        ].filter(Boolean);

        addressElement.textContent =
            addressParts.length
                ? addressParts.join(", ")
                : "Address not yet added";
    }


    const cityElement =
        document.getElementById(
            "propertyHealthRecordCity"
        );

    if (cityElement) {

        const locationParts = [
            property.city,
            property.postalCode,
            property.state || property.region
        ].filter(Boolean);

        cityElement.textContent =
            locationParts.length
                ? locationParts.join(", ")
                : "Location not yet added";
    }


    const countryElement =
        document.getElementById(
            "propertyHealthRecordCountry"
        );

    if (countryElement) {

        countryElement.textContent =
            property.country ||
            "Country not yet added";
    }



    // --------------------------------------------------------
    // PROPERTY ID — PHI-PRP-XXXXXXXX
    // --------------------------------------------------------

    const propertyIdElement =
        document.getElementById("propertyHealthRecordId");

    const phiPropertyId =
        property.propertyId ||
        property.id ||
        window.AppState?.homeProject?.propertyId ||
        window.AppState?.project?.propertyId ||
        window.AppState?.property?.id ||
        "";

    if (propertyIdElement) {
        propertyIdElement.textContent =
            typeof phiPropertyId === "string" &&
                phiPropertyId.startsWith("PHI-PRP-")
                ? phiPropertyId
                : "Not assigned";
    }


    const assessmentStatusElement =
        document.getElementById(
            "propertyHealthRecordAssessmentStatus"
        );

    if (assessmentStatusElement) {

        assessmentStatusElement.textContent =
            "In progress";
    }

    // --------------------------------------------------------
    // ENVIRONMENT
    // --------------------------------------------------------
    const homeProject =
        window.AppState?.homeProject ||
        window.AppState?.project ||
        {};

    const floors =
        Array.isArray(homeProject?.floors)
            ? homeProject.floors
            : [];

    // Indoor Sources are stored in floor.sources
    const indoorCount =
        floors.reduce(
            (total, floor) =>
                total +
                (
                    Array.isArray(floor?.sources)
                        ? floor.sources.length
                        : 0
                ),
            0
        );

    // Outdoor Sources are stored at Property / Project level
    const outdoorSources =
        Array.isArray(homeProject?.outdoorSources)
            ? homeProject.outdoorSources
            : [];

    const outdoorCount =
        outdoorSources.length;

    const sourceCount =
        indoorCount +
        outdoorCount;

    const floorCount =
        floors.length;

    const environmentElement =
        document.getElementById(
            "propertyHealthRecordEnvironment"
        );

    if (environmentElement) {

        const indoorElement =
            document.getElementById(
                "propertyHealthRecordIndoorSources"
            );

        const outdoorElement =
            document.getElementById(
                "propertyHealthRecordOutdoorSources"
            );

        const totalElement =
            document.getElementById(
                "propertyHealthRecordTotalSources"
            );

        const floorsElement =
            document.getElementById(
                "propertyHealthRecordFloors"
            );

        if (indoorElement) {
            indoorElement.textContent =
                indoorCount;
        }

        if (outdoorElement) {
            outdoorElement.textContent =
                outdoorCount;
        }

        if (totalElement) {
            totalElement.textContent =
                sourceCount;
        }

        if (floorsElement) {
            floorsElement.textContent =
                floorCount;
        }
    }

    // --------------------------------------------------------
    // LIFESTYLE
    // --------------------------------------------------------

    const lifestyleAreas =
        Array.isArray(homeProject?.floors)
            ? homeProject.floors.flatMap(
                floor =>
                    Array.isArray(floor?.zones)
                        ? floor.zones
                        : []
            )
            : [];

    const lifestyleCount =
        Array.isArray(lifestyleAreas)
            ? lifestyleAreas.length
            : 0;

    const lifestyleElement =
        document.getElementById(
            "propertyHealthRecordLifestyle"
        );

    if (lifestyleElement) {

        if (lifestyleCount === 0) {
            lifestyleElement.textContent =
                "Living areas not yet added";
        } else if (lifestyleCount === 1) {
            lifestyleElement.textContent =
                "1 living area added";
        } else {
            lifestyleElement.textContent =
                `${lifestyleCount} living areas added`;
        }
    }

    // --------------------------------------------------------
    // ASSESSMENT
    // --------------------------------------------------------

    const assessmentElement =
        document.getElementById(
            "propertyHealthRecordAssessment"
        );

    if (assessmentElement) {
        assessmentElement.textContent =
            "Initial Home Assessment";
    }

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

    const statusElement =
        document.getElementById(
            "propertyHealthRecordModalStatus"
        );

    if (statusElement) {

        if (
            sourceCount > 0 ||
            lifestyleCount > 0
        ) {
            statusElement.textContent =
                "Property profile in progress";
        } else {
            statusElement.textContent =
                "Initial record created";
        }
    }

    // --------------------------------------------------------
    // RECORD HISTORY
    // --------------------------------------------------------

    const historyElement =
        document.getElementById(
            "propertyHealthRecordHistoryItems"
        );

    if (historyElement) {

        const assessment =
            window.AppState?.propertyAssessment ||
            {};

        const historyItems = [];

        // ----------------------------------------------------
        // PROPERTY RECORD CREATED
        // ----------------------------------------------------

        const propertyCreatedAt =
            property?.createdAt ||
            property?.created_at ||
            window.AppState?.homeProject?.createdAt ||
            window.AppState?.homeProject?.created_at ||
            window.AppState?.project?.createdAt ||
            window.AppState?.project?.created_at ||
            assessment?.createdAt ||
            assessment?.created_at ||
            null;

        let propertyCreatedDateText = "Date not available";

        if (propertyCreatedAt) {

            const createdDate =
                new Date(propertyCreatedAt);

            if (!Number.isNaN(createdDate.getTime())) {

                propertyCreatedDateText =
                    createdDate.toLocaleDateString(
                        "en-GB",
                        {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        }
                    );
            }
        }


        historyItems.push(`
            <div class="property-health-record-history-item">

                <div class="property-health-record-history-dot"></div>

                <div>

                    <div class="property-health-record-history-title">
                        Initial record created
                    </div>

                    <div class="property-health-record-history-date">
                        ${propertyCreatedDateText}
                    </div>

                    <div class="property-health-record-history-subtitle">
                        Your Property Health Record has started.
                    </div>

                </div>

            </div>
        `);

        // ----------------------------------------------------
        // CURRENT HOME ASSESSMENT
        // ----------------------------------------------------

        if (assessment.id) {

            historyItems.push(`
                <div class="property-health-record-history-item">

                    <div class="property-health-record-history-dot"></div>

                    <div>
                        <div class="property-health-record-history-title">
                            Initial Home Assessment
                        </div>

                        <div class="property-health-record-history-subtitle">
                            Current Home Assessment · In progress
                        </div>
                    </div>

                </div>
            `);
        }

        // ----------------------------------------------------
        // FULL EMF INSIGHT REPORT
        // ----------------------------------------------------

        const fullReportUnlocked =
            window.AppState?.entitlements?.homeFullReport === true;

        if (fullReportUnlocked) {

            historyItems.push(`
                <div class="property-health-record-history-item">

                    <div class="property-health-record-history-dot"></div>

                    <div>
                        <div class="property-health-record-history-title">
                            Full EMF Insight Report
                        </div>

                        <div class="property-health-record-history-subtitle">
                            Detailed Home Assessment added to your Property Health Record.
                        </div>
                    </div>

                </div>
            `);
        }

        // ----------------------------------------------------
        // PROFESSIONAL ASSESSMENT
        // -------------------------------

        const professionalAssessments =
            window.AppState?.professionalAssessments ||
            [];

        const professionalAssessment =
            professionalAssessments.find(
                assessment =>
                    assessment &&
                    assessment.id &&
                    (
                        assessment.propertyId ===
                        property.id
                    )
            ) ||
            professionalAssessments.find(
                assessment =>
                    assessment &&
                    assessment.id
            ) ||
            null;

        if (
            professionalAssessment?.id
        ) {

            historyItems.push(`
                <div class="property-health-record-history-item">

                    <div class="property-health-record-history-dot"></div>

                    <div>
                        <div class="property-health-record-history-title">
                            Professional Assessment
                        </div>

                        <div class="property-health-record-history-subtitle">
                            Professional assessment associated with this Property Health Record.
                        </div>
                    </div>

                </div>
            `);
        }

        historyElement.innerHTML =
            historyItems.join("");
    }


    // --------------------------------------------------------
    // OPEN
    // --------------------------------------------------------

    modal.classList.add("active");

    document.body.classList.add(
        "property-health-record-open"
    );

    // Activate Property Health Record in the Wellness sidebar.
    document.querySelectorAll("[data-home-nav]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.homeNav === "property-record"
        );
    });

    console.log(
        "[PHR ACTIVE CHECK]",
        [...document.querySelectorAll("[data-home-nav]")].map(button => ({
            nav: button.dataset.homeNav,
            active: button.classList.contains("active")
        }))
    );


}


function closePropertyHealthRecord() {

    const modal =
        document.getElementById(
            "propertyHealthRecordModal"
        );

    if (!modal) {
        return;
    }

    modal.style.display = "none";
    document.body.classList.remove("professional-profile-open");
    modal.classList.remove("active");

    document.body.classList.remove(
        "property-health-record-open"
    );

    // Restore the correct sidebar item based on the current screen.
    const phrOpen =
        document.body.classList.contains("property-health-record-open");
    // Do not force Home active when opening the Property Health Dashboard.
    if (!document.getElementById("propertyHealthDashboardView")?.checkVisibility()) {
        document.querySelectorAll("[data-home-nav]").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.homeNav === "home"
            );
        });
    }
}

// ============================================================
// PROPERTY HEALTH DASHBOARD
// ============================================================

function populatePropertyHealthDashboard() {

    console.log("🏠 PHR DASHBOARD POPULATE START");

    const property =
        window.AppState?.property ||
        {};

    const ownershipElement =
        document.getElementById("dashboardPropertyOwnership");

    if (ownershipElement) {
        ownershipElement.textContent =
            property.isOwner === true
                ? "You (Property Owner)"
                : "—";
    }

    const propertyReference =
        document.getElementById("dashboardPropertyId");

    if (propertyReference) {
        propertyReference.textContent =
            property.propertyReference || "—";
    }

    const homeProject =
        window.AppState?.homeProject ||
        window.AppState?.project ||
        {};

    // ==================================================
    // CURRENT PROJECT CONTEXT
    // ==================================================

    const currentProjectName =
        document.getElementById("phrCurrentProjectName");

    if (currentProjectName) {
        currentProjectName.textContent =
            homeProject.name || "Home Project";
    }

    const currentProjectMeta =
        document.getElementById("phrCurrentProjectMeta");

    if (currentProjectMeta) {
        const projectId =
            homeProject.project_id || homeProject.id;

        currentProjectMeta.textContent =
            projectId ? `Project ID: ${projectId}` : "";
    }

    const assessment =
        window.AppState?.propertyAssessment ||
        {};


    // ==================================================
    // PROPERTY HEALTH RECORD — DISPLAY
    // ==================================================

    const phrRecord =
        window.AppState?.propertyHealthRecord || {};



    const phrRecordStatus =
        document.getElementById("phrRecordStatus");

    if (phrRecordStatus) {
        phrRecordStatus.textContent =
            phrRecord.status
                ? phrRecord.status.charAt(0).toUpperCase() +
                phrRecord.status.slice(1)
                : "—";
    }

    const phrRecordId =
        document.getElementById("phrRecordId");

    if (phrRecordId) {
        phrRecordId.textContent =
            phrRecord.phrReference || "—";
    }

    const propertyPhrId =
        document.getElementById("dashboardPropertyPhrId");

    if (propertyPhrId) {
        propertyPhrId.textContent =
            phrRecord.phrReference || "—";
    }

    const formatPHRDate = (value) => {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    };


    // ==================================================
    // PROPERTY IDENTITY CARD
    // ==================================================

    const identityPropertyName =
        document.getElementById("phrIdentityPropertyName");

    if (identityPropertyName) {
        identityPropertyName.textContent =
            property.name || "My Property";
    }

    const identityPropertyType =
        document.getElementById("phrIdentityPropertyType");

    if (identityPropertyType) {
        identityPropertyType.textContent =
            property.propertyType || "Property";
    }

    const identityLocation =
        document.getElementById("phrIdentityLocation");

    if (identityLocation) {
        identityLocation.textContent = [
            property.city,
            property.country
        ].filter(Boolean).join(", ") || "—";
    }

    const identityAddress =
        document.getElementById("phrIdentityAddress");

    if (identityAddress) {
        const addressParts = [
            property.address,
            property.houseNumber,
            property.unit
        ].filter(Boolean);

        identityAddress.textContent =
            addressParts.join(", ") || "Address not yet added";
    }

    const identityPropertyId =
        document.getElementById("phrIdentityPropertyId");

    if (identityPropertyId) {
        identityPropertyId.textContent =
            property.propertyReference || "—";
    }

    const identityPhrId =
        document.getElementById("phrIdentityPhrId");

    if (identityPhrId) {
        identityPhrId.textContent =
            phrRecord.phrReference || "—";
    }

    const identityStatus =
        document.getElementById("phrIdentityStatus");

    if (identityStatus) {
        identityStatus.textContent =
            phrRecord.status
                ? phrRecord.status.charAt(0).toUpperCase() +
                phrRecord.status.slice(1)
                : "—";
    }

    const identityCreated =
        document.getElementById("phrIdentityCreated");

    if (identityCreated) {
        identityCreated.textContent =
            formatPHRDate(phrRecord.createdAt);
    }

    const identityUpdated =
        document.getElementById("phrIdentityUpdated");

    if (identityUpdated) {
        identityUpdated.textContent =
            formatPHRDate(phrRecord.updatedAt);
    }


    const phrRecordCreated =
        document.getElementById("phrRecordCreated");

    if (phrRecordCreated) {
        phrRecordCreated.textContent =
            formatPHRDate(phrRecord.createdAt);
    }

    const phrRecordUpdated =
        document.getElementById("phrRecordUpdated");

    if (phrRecordUpdated) {
        phrRecordUpdated.textContent =
            formatPHRDate(phrRecord.updatedAt);
    }

    console.log("🏠 PHR RECORD DISPLAY:", {
        id: phrRecord.id,
        status: phrRecord.status,
        createdAt: phrRecord.createdAt,
        updatedAt: phrRecord.updatedAt
    });


    // ================================
    // PHR REPORTS
    // ================================

    const reportsContainer =
        document.getElementById("phrReportsContainer");

    if (reportsContainer) {
        reportsContainer.innerHTML = `
            <div class="property-health-dashboard-card">
                Loading reports...
            </div>
        `;

        (async () => {
            try {
                const projectId =
                    homeProject.project_id ||
                    homeProject.id;

                if (!projectId) {
                    throw new Error("Home project ID not found");
                }

                const token =
                    localStorage.getItem("token");

                const response = await fetch(
                    `${window.API || API}/reports/me`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        cache: "no-store"
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `Reports request failed: ${response.status}`
                    );
                }

                const reports = await response.json();

                console.log("[PHR] ALL REPORTS FROM API:", reports);
                console.log("[PHR] FILTER VALUES:", {
                    projectId,
                    homeProject,
                    reportProjects: reports.map(r => ({
                        id: r.id,
                        project_id: r.project_id,
                        workspace: r.workspace,
                        created_at: r.created_at
                    }))
                });

                const homeReports = reports.filter(report =>
                    String(report.project_id) === String(projectId) &&
                    String(report.workspace || "").toLowerCase() === "home"
                );

                console.log("[PHR] Home reports:", homeReports);
                console.log("[PHR] REPORT CONTAINER:", reportsContainer);
                console.log("[PHR] REPORT COUNT:", homeReports.length);

                if (homeReports.length === 0) {
                    reportsContainer.innerHTML = `
        <div class="property-health-dashboard-card">
            No reports available yet.
        </div>
    `;
                } else {
                    reportsContainer.innerHTML = homeReports.map(report => `
        <div class="property-health-dashboard-card"
             style="margin-bottom: 12px;">

            <div style="display:flex;
                        justify-content:space-between;
                        align-items:center;
                        gap:16px;">

                <div>
                    <strong>Property EMF Report</strong>

                    <div style="font-size:13px; margin-top:5px;">
                        ${report.project_name || "My Property"}
                    </div>

                    <div style="font-size:12px; color:#64748b; margin-top:4px;">
                        ${report.created_at
                            ? new Date(report.created_at).toLocaleDateString()
                            : ""}
                    </div>
                </div>

                <button
                    type="button"
                    class="phr-download-report"
                    data-report-id="${report.id}">
                    Download PDF
                </button>

            </div>
        </div>
    `).join("");

                    reportsContainer
                        .querySelectorAll(".phr-download-report")
                        .forEach(button => {
                            button.addEventListener("click", async () => {
                                try {
                                    const token = localStorage.getItem("token");
                                    const reportId = button.dataset.reportId;

                                    const response = await fetch(
                                        `${window.API || API}/reports/${reportId}/download`,
                                        {
                                            headers: {
                                                Authorization: `Bearer ${token}`
                                            }
                                        }
                                    );

                                    if (!response.ok) {
                                        throw new Error("PDF download failed");
                                    }

                                    const blob = await response.blob();
                                    const url = URL.createObjectURL(blob);

                                    const link = document.createElement("a");
                                    link.href = url;
                                    link.download = `property-report-${reportId}.pdf`;
                                    link.click();

                                    URL.revokeObjectURL(url);

                                } catch (error) {
                                    console.error("[PHR] Download error:", error);
                                    alert("Unable to download report.");
                                }
                            });
                        });
                }

            } catch (error) {
                console.error("[PHR] Reports loading error:", error);
                reportsContainer.innerHTML = `
                    <div class="property-health-dashboard-card">
                        Reports could not be loaded.
                    </div>
                `;
            }
        })();
    }

    // ================================
    // PHR DEEPER UNDERSTANDING HISTORY
    // ================================

    const deeperAnalysesContainer =
        document.getElementById("phrDeeperAnalysesContainer");

    if (deeperAnalysesContainer) {
        deeperAnalysesContainer.textContent =
            "Loading Deeper Understanding history...";

        (async () => {
            try {
                const propertyUid =
                    window.AppState?.property?.id;

                if (!propertyUid) {
                    throw new Error("Property UID not found");
                }

                const data =
                    await window.loadPropertyDeeperAnalyses(propertyUid);

                console.log(
                    "[PHR] Property Deeper Analyses:",
                    data
                );

                if (!Array.isArray(data.analyses) ||
                    data.analyses.length === 0) {

                    deeperAnalysesContainer.textContent =
                        "No Deeper Understanding analyses available yet.";

                    return;
                }

                deeperAnalysesContainer.textContent =
                    `${data.analyses.length} Deeper Understanding analysis(es) found.`;

            } catch (error) {
                console.error(
                    "[PHR] Deeper Analyses loading error:",
                    error
                );

                deeperAnalysesContainer.textContent =
                    "Deeper Understanding history could not be loaded.";
            }
        })();
    }

    console.log("PHR REPORTS DATA CHECK:", {
        assessmentReports: assessment.reports,
        projectReports: homeProject.reports,
        assessmentId: assessment.id,
        propertyId: property.id
    });

    // --------------------------------------------------------
    // PROPERTY
    // --------------------------------------------------------

    const propertyTypeElement =
        document.getElementById(
            "dashboardPropertyType"
        );

    if (propertyTypeElement) {
        propertyTypeElement.textContent =
            property.propertyType ||
            "Property";
    }

    const locationElement =
        document.getElementById(
            "dashboardPropertyLocation"
        );

    if (locationElement) {

        const locationParts = [
            property.city,
            property.country
        ].filter(Boolean);

        locationElement.textContent =
            locationParts.length
                ? locationParts.join(", ")
                : "Location not yet added";
    }

    const propertyAddressElement =
        document.getElementById(
            "dashboardPropertyAddress"
        );

    if (propertyAddressElement) {

        const addressParts = [
            property.address,
            property.houseNumber,
            property.unit
        ].filter(Boolean);

        propertyAddressElement.textContent =
            addressParts.length
                ? addressParts.join(", ")
                : "Address not yet added";
    }

    const floors =
        Array.isArray(homeProject?.floors)
            ? homeProject.floors
            : [];

    const floorsElement =
        document.getElementById(
            "dashboardPropertyFloors"
        );

    if (floorsElement) {
        floorsElement.textContent =
            floors.length;
    }

    // --------------------------------------------------------
    // FLOOR PLANS & HISTORY
    // --------------------------------------------------------

    const floorPlansContainer =
        document.getElementById(
            "phrFloorPlansContainer"
        );

    if (floorPlansContainer) {

        floorPlansContainer.innerHTML = "";

        floors.forEach(floor => {

            const versions =
                Array.isArray(floor?.planVersions)
                    ? floor.planVersions
                    : [];

            const activeVersion =
                versions.find(
                    version =>
                        version.id === floor.activePlanVersionId
                ) ||
                versions.find(
                    version => version.status === "active"
                );

            const floorCard =
                document.createElement("div");

            floorCard.className =
                "phr-floor-plan-card";

            // FLOOR PLAN THUMBNAIL

            const planImage =
                document.createElement("img");

            planImage.className =
                "phr-floor-plan-thumbnail";

            planImage.alt =
                `${floor.name || "Floor"} plan`;

            if (floor.image instanceof HTMLImageElement) {

                planImage.onerror = () => {
                    console.error("[PHR PLAN IMAGE ERROR]", {
                        floorName: floor.name,
                        src: planImage.src,
                        imageSrc: floor.image?.src,
                        imageComplete: floor.image?.complete,
                        naturalWidth: floor.image?.naturalWidth
                    });
                };

                planImage.onload = () => {
                    console.log("[PHR PLAN IMAGE LOADED]", {
                        floorName: floor.name,
                        src: planImage.src,
                        naturalWidth: planImage.naturalWidth
                    });
                };

                planImage.src =
                    floor.image.currentSrc || floor.image.src;

            } else if (
                typeof floor.imageData === "string" &&
                floor.imageData.startsWith("data:image/")
            ) {
                planImage.src = floor.imageData;
            } else {
                console.warn("[PHR PLAN IMAGE MISSING]", {
                    floorName: floor.name
                });
            }

            floorCard.appendChild(planImage);

            // FLOOR PLAN INFORMATION

            const floorDetails =
                document.createElement("div");

            floorDetails.className =
                "phr-floor-plan-details";

            const floorMainInfo =
                document.createElement("div");

            floorMainInfo.className =
                "phr-floor-plan-main-info";

            const floorTitle =
                document.createElement("h3");

            floorTitle.textContent =
                floor.name || "Unnamed Floor";

            const planInfo =
                document.createElement("p");

            planInfo.textContent =
                activeVersion
                    ? `Active plan · Version ${activeVersion.version}`
                    : "No active plan version";

            const historyInfo =
                document.createElement("p");

            historyInfo.textContent =
                `${versions.length} plan version${versions.length === 1 ? "" : "s"} saved`;

            floorMainInfo.append(
                floorTitle,
                historyInfo
            );

            const floorTechnicalInfo =
                document.createElement("div");

            floorTechnicalInfo.className =
                "phr-floor-plan-technical-info";

            const calibrationInfo =
                document.createElement("p");

            calibrationInfo.textContent =
                `Calibration: ${floor.scaleConfirmed
                    ? "Confirmed"
                    : "Not confirmed"
                }`;

            const fileInfo =
                document.createElement("p");

            fileInfo.textContent =
                activeVersion?.plan?.imageFileName ||
                "Plan file information unavailable";

            floorTechnicalInfo.append(
                planInfo,
                calibrationInfo,
                fileInfo
            );

            // PLAN RECORDS

            const floorPlanRecords =
                document.createElement("div");

            floorPlanRecords.className =
                "phr-floor-plan-records";

            const archivedVersions = versions.filter(
                version => version.status === "archived"
            );

            const savedAssessments = versions.filter(
                version => !!version.assessment
            );

            const archivedDates = archivedVersions
                .map(version => version.archivedAt)
                .filter(Boolean)
                .map(date => new Date(date))
                .filter(date => !Number.isNaN(date.getTime()))
                .sort((a, b) => b - a);

            const lastArchived = archivedDates.length
                ? archivedDates[0].toLocaleDateString()
                : "—";

            floorPlanRecords.innerHTML = `
    <h4>Plan Records</h4>

    <p>
        <span>Archived versions</span>
        <strong>${archivedVersions.length}</strong>
    </p>

    <p>
        <span>Saved assessments</span>
        <strong>${savedAssessments.length}</strong>
    </p>

    <p>
        <span>Last archived</span>
        <strong>${lastArchived}</strong>
    </p>
`;

            floorDetails.append(
                floorMainInfo,
                floorTechnicalInfo,
                floorPlanRecords
            );

            const historyButton = document.createElement("button");
            historyButton.type = "button";
            historyButton.className = "phr-floor-history-button";
            historyButton.textContent = "View Plan History →";

            historyButton.addEventListener("click", () => {
                window.openHomeFloorPlanHistoryInfo?.(floor);
            });

            floorDetails.appendChild(historyButton);

            floorCard.append(
                planImage,
                floorDetails
            );

            floorPlansContainer.appendChild(
                floorCard
            );

        });

        if (floors.length === 0) {
            floorPlansContainer.textContent =
                "No floor plans added yet.";
        }
    }

    // --------------------------------------------------------
    // ENVIRONMENT
    // --------------------------------------------------------

    const indoorCount =
        floors.reduce(
            (total, floor) =>
                total +
                (
                    Array.isArray(floor?.sources)
                        ? floor.sources.length
                        : 0
                ),
            0
        );

    const outdoorSources =
        Array.isArray(homeProject?.outdoorSources)
            ? homeProject.outdoorSources
            : [];

    const outdoorCount =
        outdoorSources.length;

    const totalSourceCount =
        indoorCount +
        outdoorCount;



    const indoorElement =
        document.getElementById(
            "dashboardIndoorSources"
        );

    if (indoorElement) {
        indoorElement.textContent =
            `${indoorCount} identified`;
    }

    const outdoorElement =
        document.getElementById(
            "dashboardOutdoorSources"
        );

    if (outdoorElement) {
        outdoorElement.textContent =
            `${outdoorCount} identified`;
    }

    const totalElement =
        document.getElementById(
            "dashboardTotalSources"
        );

    if (totalElement) {
        totalElement.textContent =
            `${totalSourceCount} identified`;
    }

    // --------------------------------------------------------
    // LIFESTYLE — ACTIVE MEASUREMENT CYCLE
    // --------------------------------------------------------

    const activeCycle =
        homeProject?.activeMeasurementCycle;

    const activeCycleData =
        homeProject?.activeMeasurementCycleData;

    const activeCycleFloors =
        activeCycle?.floors || [];

    const lifestyleAreas = activeCycle
        ? activeCycleFloors.flatMap(cycleFloor => {

            const floorSnapshot =
                activeCycleData?.floors?.[cycleFloor.floor_id];

            return Array.isArray(floorSnapshot?.zones)
                ? floorSnapshot.zones
                : [];

        })
        : [];

    const lifestyleElements = [
        document.getElementById("phrLifestyleAreasContainer")
    ].filter(Boolean);

    lifestyleElements.forEach(lifestyleElement => {

        if (lifestyleAreas.length === 0) {

            lifestyleElement.textContent =
                activeCycle
                    ? "No Lifestyle Areas available in the active cycle."
                    : "No active Measurement Cycle.";

            return;
        }

        lifestyleElement.innerHTML = lifestyleAreas.map(area => {

            const points = Array.isArray(area.measurementPoints)
                ? area.measurementPoints
                : [];

            const measuredPoints = points.filter(
                point => point.measured === true
            ).length;

            const totalPoints = points.length;

            const coverage = totalPoints
                ? Math.round(measuredPoints / totalPoints * 100)
                : 0;

            const areaName =
                area.zoneType === "sleep"
                    ? "Sleep"
                    : area.zoneType === "relax"
                        ? "Rest / Relax"
                        : area.zoneType === "work"
                            ? "Work"
                            : area.zoneType === "child"
                                ? "Child"
                                : area.zoneType || "Lifestyle Area";

            const status =
                measuredPoints === 0
                    ? "Not Measured"
                    : measuredPoints === totalPoints
                        ? "Confirmed"
                        : "In Progress";

            return `
                <div class="property-health-dashboard-card"
                     style="margin-bottom:10px;">

                    <strong>${areaName}</strong>

                    <div style="font-size:13px; margin-top:4px;">
                        ${area.lifestylePresetLabel || ""}
                    </div>

                    <div style="font-size:13px; margin-top:6px;">
                        ${status} · ${measuredPoints}/${totalPoints} points
                    </div>

                    <div style="font-size:13px; margin-top:4px;">
                        Coverage: ${coverage}%
                    </div>

                </div>
            `;

        }).join("");

    });


    // --------------------------------------------------------
    // CURRENT ASSESSMENT
    // --------------------------------------------------------

    const assessmentElement =
        document.getElementById(
            "propertyHealthDashboardAssessment"
        );

    if (assessmentElement) {

        assessmentElement.textContent =
            "Initial Home Assessment";
    }

    const assessmentStatusElement =
        document.getElementById(
            "propertyHealthDashboardAssessmentStatus"
        );

    if (assessmentStatusElement) {

        assessmentStatusElement.textContent =
            "In progress";
    }


    // --------------------------------------------------------
    // RECORD HISTORY — CREATED DATE
    // --------------------------------------------------------

    const propertyCreatedAt =
        property?.createdAt ||
        property?.created_at ||
        window.AppState?.homeProject?.createdAt ||
        window.AppState?.homeProject?.created_at ||
        window.AppState?.project?.createdAt ||
        window.AppState?.project?.created_at ||
        assessment?.createdAt ||
        assessment?.created_at ||
        null;

    let propertyCreatedDateText =
        "Date not available";

    if (propertyCreatedAt) {

        const createdDate =
            new Date(
                propertyCreatedAt
            );

        if (
            !Number.isNaN(
                createdDate.getTime()
            )
        ) {

            propertyCreatedDateText =
                createdDate.toLocaleDateString(
                    "en-GB",
                    {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    }
                );
        }
    }

    console.log(
        "🏠 PHR CREATED DATE DEBUG:",
        {
            propertyCreatedDateText,
            resolvedPropertyCreatedAt: propertyCreatedAt,

            propertyCreatedAt:
                property?.createdAt ?? null,

            propertyCreated_at:
                property?.created_at ?? null,

            homeProjectCreatedAt:
                window.AppState?.homeProject?.createdAt ?? null,

            homeProjectCreated_at:
                window.AppState?.homeProject?.created_at ?? null,

            projectCreatedAt:
                window.AppState?.project?.createdAt ?? null,

            projectCreated_at:
                window.AppState?.project?.created_at ?? null,

            assessmentCreatedAt:
                assessment?.createdAt ?? null,

            assessmentCreated_at:
                assessment?.created_at ?? null,

            property
        }
    );

    const createdDateElements = [
        document.getElementById(
            "propertyHealthDashboardCreatedDate"
        ),
        ...document.querySelectorAll(
            '[id="dashboardPropertyCreatedDate"]'
        )
    ].filter(Boolean);

    createdDateElements.forEach(createdDateElement => {
        createdDateElement.textContent =
            propertyCreatedDateText ||
            property?.created_at ||
            property?.createdAt ||
            "";
    });


    // ==================================================
    // ACCESS & ENTITLEMENTS
    // ==================================================

    const simpleReportActive =
        window.homeSimpleReportUnlocked === true;

    const measureMonthlyActive =
        window.homeMeasureMonthlyActive === true;

    const phrAccessActive =
        window.homePhrAccessActive === true;

    const anyAccessActive =
        phrAccessActive ||
        simpleReportActive ||
        measureMonthlyActive;

    const accessBadge =
        document.getElementById("phrAccessOverallBadge");

    const noActiveAccessElement =
        document.getElementById("phrNoActiveAccess");

    const simpleReportStatus =
        document.getElementById("phrSimpleReportStatus");

    const simpleReportPrice =
        document.getElementById("phrSimpleReportPrice");

    const simpleReportValidUntil =
        document.getElementById("phrSimpleReportValidUntil");

    const measureMonthlyStatus =
        document.getElementById("phrMeasureMonthlyStatus");

    const measureMonthlyPrice =
        document.getElementById("phrMeasureMonthlyPrice");

    const measureMonthlyNextPayment =
        document.getElementById("phrMeasureMonthlyNextPayment");

    // OVERALL ACCESS STATUS

    if (accessBadge) {
        accessBadge.textContent =
            anyAccessActive ? "Active" : "No active access";

        accessBadge.classList.toggle(
            "is-inactive",
            !anyAccessActive
        );
    }

    if (noActiveAccessElement) {
        noActiveAccessElement.style.display =
            anyAccessActive ? "none" : "flex";
    }

    // SIMPLE PROPERTY EMF REPORT

    if (simpleReportStatus) {
        simpleReportStatus.textContent =
            simpleReportActive ? "Active" : "Inactive";
    }

    if (simpleReportValidUntil) {
        const expiryDate =
            window.homeSimpleReportExpiresAt || null;

        if (expiryDate) {
            const date = new Date(expiryDate);

            simpleReportValidUntil.textContent =
                Number.isNaN(date.getTime())
                    ? "—"
                    : date.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                    });
        } else {
            simpleReportValidUntil.textContent = "—";
        }
    }

    // MEASURE MY PROPERTY

    const monthlyStatus =
        window.homeMeasureMonthlyStatus || "not_purchased";

    const monthlyNextPayment =
        window.homeMeasureMonthlyNextPaymentAt || null;

    const monthlyEndedAt =
        window.homeMeasureMonthlyEndedAt || null;

    const formatAccessDate = value => {
        if (!value) return null;

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? null
            : date.toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    };

    if (measureMonthlyStatus) {
        if (monthlyStatus === "active_until") {
            const date = formatAccessDate(monthlyNextPayment);

            measureMonthlyStatus.textContent =
                date ? `Active until ${date}` : "Active";
        } else if (monthlyStatus === "active") {
            measureMonthlyStatus.textContent = "Active";
        } else if (monthlyStatus === "expired") {
            const date = formatAccessDate(monthlyEndedAt);

            measureMonthlyStatus.textContent =
                date ? `Expired on ${date}` : "Expired";
        } else {
            measureMonthlyStatus.textContent = "Not purchased";
        }
    }

    if (measureMonthlyNextPayment) {
        measureMonthlyNextPayment.textContent =
            monthlyStatus === "active" && monthlyNextPayment
                ? formatAccessDate(monthlyNextPayment)
                : "—";
    }

    // DYNAMIC PRICING

    (async () => {
        try {
            const currency = String(
                window.EMF_SELECTED_CURRENCY ||
                localStorage.getItem("emf_selected_currency") ||
                "EUR"
            ).toUpperCase();

            const region =
                currency === "USD" ? "US" : "EU";

            const response = await fetch(
                `${window.API || API}/pricing`
            );

            if (!response.ok) {
                throw new Error("Pricing request failed.");
            }

            const pricing = await response.json();

            const products =
                pricing?.regions?.[region]?.products || {};

            const formatPrice = product => {
                if (
                    !product ||
                    !product.available ||
                    !Number.isFinite(Number(product.price))
                ) {
                    return "Price unavailable";
                }

                const formatted = new Intl.NumberFormat(
                    undefined,
                    {
                        style: "currency",
                        currency,
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2
                    }
                ).format(Number(product.price));

                const billing =
                    product.billing === "monthly"
                        ? " / month"
                        : product.billing === "one_time"
                            ? " / one-time"
                            : "";

                return formatted + billing;
            };

            if (simpleReportPrice) {
                simpleReportPrice.textContent =
                    formatPrice(products.HOME_SIMPLE_REPORT);
            }

            if (measureMonthlyPrice) {
                measureMonthlyPrice.textContent =
                    formatPrice(products.HOME_MEASURE_MONTHLY);
            }

        } catch (error) {
            console.error(
                "[PHR] Pricing loading error:",
                error
            );

            if (simpleReportPrice) {
                simpleReportPrice.textContent =
                    "Price unavailable";
            }

            if (measureMonthlyPrice) {
                measureMonthlyPrice.textContent =
                    "Price unavailable";
            }
        }
    })();


    // --------------------------------------------------------
    // RELATED PROJECTS
    // --------------------------------------------------------

    const relatedProjectsContainer =
        document.getElementById("phrRelatedProjectsContainer");

    if (relatedProjectsContainer) {

        const projectId =
            homeProject?.project_id ||
            homeProject?.id ||
            null;

        const projectName =
            homeProject?.name ||
            homeProject?.project_name ||
            "Home Wellness Project";

        if (projectId) {

            relatedProjectsContainer.innerHTML = `
                <div class="property-health-dashboard-card">
                    <strong>${projectName}</strong>
                    <p>Home Wellness Project</p>
                    <p>Project ID: ${projectId}</p>
                </div>
            `;

        } else {

            relatedProjectsContainer.textContent =
                "No related projects available yet.";

        }
    }

    // --------------------------------------------------------
    // PROPERTY HISTORY
    // --------------------------------------------------------

    const propertyHistoryContainer =
        document.getElementById("phrPropertyHistoryContainer");

    if (propertyHistoryContainer) {

        const historyEvents = [];

        // PROPERTY & PHR CREATED
        const propertyCreatedDate =
            property?.createdAt ||
            property?.created_at ||
            phrRecord?.createdAt ||
            null;

        if (propertyCreatedDate) {
            historyEvents.push({
                title: "Property & PHR Created",
                date: propertyCreatedDate,
                description: "Property Health Record created."
            });
        }

        // DEEPER UNDERSTANDING ANALYSES
        (async () => {
            try {
                const propertyUid = property?.id;

                if (propertyUid && typeof window.loadPropertyDeeperAnalyses === "function") {

                    const data =
                        await window.loadPropertyDeeperAnalyses(propertyUid);

                    if (Array.isArray(data?.analyses)) {

                        data.analyses.forEach(analysis => {

                            if (analysis.created_at) {
                                historyEvents.push({
                                    title: "Deeper Understanding Completed",
                                    date: analysis.created_at,
                                    description:
                                        `Analysis #${analysis.analysis_id} · ` +
                                        `Cycle #${analysis.measurement_cycle_number} · ` +
                                        `${analysis.coverage_percent}% coverage`
                                });
                            }

                        });
                    }
                }

                // MEASUREMENT CYCLE EVENTS
                const projectId =
                    homeProject?.project_id ||
                    homeProject?.id ||
                    null;

                if (
                    projectId &&
                    typeof window.loadProjectMeasurementCycles === "function"
                ) {
                    const cyclesData =
                        await window.loadProjectMeasurementCycles(projectId);

                    const cycles = cyclesData.cycles || [];

                    cycles.forEach(cycle => {

                        // CYCLE STARTED
                        if (cycle.started_at) {
                            historyEvents.push({
                                title: `Measurement Cycle #${cycle.cycle_number} Started`,
                                date: cycle.started_at,
                                description:
                                    "Home Wellness measurement cycle started."
                            });
                        }

                        // CYCLE COMPLETED
                        if (
                            cycle.cycle_status === "completed" &&
                            cycle.completed_at
                        ) {
                            historyEvents.push({
                                title: `Measurement Cycle #${cycle.cycle_number} Completed`,
                                date: cycle.completed_at,
                                description:
                                    `${Number(cycle.completion?.overall_percent ?? 0).toFixed(0)}% measurement coverage completed.`
                            });
                        }

                    });
                }

                historyEvents.sort(
                    (a, b) => new Date(b.date) - new Date(a.date)
                );

                propertyHistoryContainer.innerHTML =
                    historyEvents.length
                        ? historyEvents.map(event => `
                            <div class="property-health-dashboard-card"
                                 style="margin-bottom:10px;">

                                <strong>${event.title}</strong>

                                <div style="font-size:12px; color:#64748b; margin-top:5px;">
                                    ${new Date(event.date).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        })}
                                </div>

                                <div style="font-size:13px; margin-top:5px;">
                                    ${event.description}
                                </div>

                            </div>
                        `).join("")
                        : "No property history events available yet.";

            } catch (error) {
                console.error("[PHR] Property History loading error:", error);

                propertyHistoryContainer.textContent =
                    "Property history could not be loaded.";
            }
        })();

        // --------------------------------------------------------
        // MEASUREMENT HISTORY — LOAD PROJECT CYCLES
        // --------------------------------------------------------

        const measurementHistoryContainer =
            document.getElementById("phrMeasurementHistoryContainer");

        if (measurementHistoryContainer) {

            (async () => {

                try {

                    const projectId =
                        homeProject?.project_id ||
                        homeProject?.id ||
                        null;

                    if (!projectId) {
                        measurementHistoryContainer.textContent =
                            "No Home Wellness project available.";
                        return;
                    }

                    if (typeof window.loadProjectMeasurementCycles !== "function") {
                        throw new Error("Measurement Cycles API is unavailable.");
                    }

                    measurementHistoryContainer.textContent =
                        "Loading Measurement History...";

                    const data =
                        await window.loadProjectMeasurementCycles(projectId);

                    console.log(
                        "[PHR] Measurement History loaded:",
                        data
                    );

                    // --------------------------------------------------------
                    // RENDER MEASUREMENT CYCLE HISTORY
                    // --------------------------------------------------------

                    const cycles = data.cycles || [];

                    // Prepare chronological data for Coverage Trend.
                    const coverageTrendCycles = [...cycles]
                        .filter(cycle =>
                            cycle.completion &&
                            cycle.completion.overall_percent !== null &&
                            cycle.completion.overall_percent !== undefined
                        )
                        .sort((a, b) =>
                            Number(a.cycle_number) - Number(b.cycle_number)
                        );

                    // --------------------------------------------------------
                    // MEASUREMENT HISTORY SUMMARY METRICS
                    // --------------------------------------------------------

                    const totalCycles = cycles.length;

                    const homeCycles = cycles.length;

                    // Professional cycles are not yet included
                    // in the current Home Project API response.
                    const professionalCycles = "—";

                    const totalMeasurements = cycles.reduce(
                        (total, cycle) => {
                            return total +
                                Number(cycle.completion?.measured_points || 0);
                        },
                        0
                    );

                    const latestCoverage = cycles.length
                        ? Number(cycles[0].completion?.overall_percent || 0)
                        : 0;

                    const formatDate = (value) => {

                        if (!value) return "—";

                        return new Date(value).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        });
                    };

                    const getCycleStatusLabel = (status) => {

                        const labels = {
                            in_progress: "In Progress",
                            completed: "Completed",
                            cancelled: "Cancelled"
                        };

                        return labels[status] || status || "Unknown";
                    };


                    const renderMeasurementCycleCards = (items, emptyMessage) => {

                        if (
                            measurementHistoryContainer &&
                            measurementHistoryContainer.dataset.projectNavigationInitialized !== "true"
                        ) {
                            measurementHistoryContainer.dataset.projectNavigationInitialized = "true";

                            measurementHistoryContainer.addEventListener("click", function (event) {

                                const button = event.target.closest("[data-phr-open-project]");

                                if (!button) return;
                                const projectId = button.dataset.phrOpenProject;
                                const cycleId = button.dataset.phrCycleId;

                                if (
                                    typeof window.HomeMeasurements?.openHistoricalMeasurementCycle === "function"
                                ) {
                                    window.HomeMeasurements
                                        .openHistoricalMeasurementCycle(projectId, cycleId)
                                        .catch(error => {
                                            console.error(
                                                "[PHR] Historical cycle open failed:",
                                                error
                                            );
                                        });
                                } else {
                                    console.error(
                                        "[PHR] Historical Measurement Cycle function unavailable."
                                    );
                                }

                            });
                        }

                        if (!items.length) {
                            return emptyMessage ||
                                "No Measurement Cycles available yet.";
                        }

                        // GROUP CYCLES BY PROJECT
                        const projectGroups = new Map();

                        items.forEach(cycle => {

                            const projectId =
                                cycle.project_id ||
                                homeProject?.project_id ||
                                homeProject?.id ||
                                "unknown";

                            if (!projectGroups.has(String(projectId))) {
                                projectGroups.set(String(projectId), []);
                            }

                            projectGroups.get(String(projectId)).push(cycle);

                        });

                        // RENDER PROJECT GROUPS
                        return Array.from(projectGroups.entries()).map(
                            ([projectId, projectCycles]) => {

                                const projectName =
                                    homeProject?.name ||
                                    homeProject?.project_name ||
                                    "Home Wellness Project";

                                const workspaceLabel = "Home Wellness";

                                return `
                <section style="
                    margin-bottom:22px;
                    padding:16px;
                    background:#f8fafc;
                    border:1px solid #e1eaf5;
                    border-radius:13px;
                ">

                    <!-- PROJECT HEADER -->
                    <div style="
                        display:flex;
                        align-items:center;
                        flex-wrap:wrap;
                        gap:12px;
                        margin-bottom:13px;
                    ">

                        <div style="
                            width:38px;
                            height:38px;
                            min-width:38px;
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            background:#eaf3ff;
                            border-radius:10px;
                            font-size:19px;
                        ">
                            🏠
                        </div>

                        <div style="flex:1;min-width:150px;">

                            <strong style="
                                display:block;
                                font-size:14px;
                                color:#26364d;
                            ">
                                ${projectName}
                            </strong>

                            <div style="
                                margin-top:4px;
                                font-size:11px;
                                color:#64748b;
                            ">
                                ${workspaceLabel}
                                · Project ID: ${projectId}
                                · ${projectCycles.length} Measurement
                                ${projectCycles.length === 1 ? "Cycle" : "Cycles"}
                            </div>

                        </div>

                    </div>

                    <!-- PROJECT MEASUREMENT CYCLES -->
                    <div style="
                        display:flex;
                        flex-direction:column;
                        gap:8px;
                    ">

                        ${projectCycles.map(cycle => {

                                    const completion = cycle.completion || {};

                                    const coverage =
                                        Number(completion.overall_percent || 0);

                                    const measuredPoints =
                                        Number(completion.measured_points || 0);

                                    const totalPoints =
                                        Number(completion.total_points || 0);

                                    const statusLabel =
                                        getCycleStatusLabel(cycle.cycle_status);

                                    const isCompleted =
                                        cycle.cycle_status === "completed";

                                    return `
                                <div class="property-health-dashboard-card"
                                     style="
                                        padding:11px 14px;
                                        border-radius:10px;
                                        margin:0;
                                     ">

                                    <div style="
                                        display:flex;
                                        align-items:center;
                                        flex-wrap:wrap;
                                        gap:9px 14px;
                                    ">

                                        <strong style="
                                            flex:1;
                                            min-width:130px;
                                            font-size:12px;
                                            color:#26364d;
                                        ">
                                            Measurement Cycle #${cycle.cycle_number}
                                        </strong>

                                        <span style="
                                            white-space:nowrap;
                                            font-size:10px;
                                            font-weight:700;
                                            padding:4px 9px;
                                            border-radius:20px;
                                            background:${isCompleted ? "#dcfce7" : "#dbeafe"};
                                            color:${isCompleted ? "#15803d" : "#2563eb"};
                                        ">
                                            ${statusLabel}
                                        </span>

                                        <span style="
                                            font-size:11px;
                                            color:#64748b;
                                        ">
                                            Started: ${formatDate(cycle.started_at)}
                                            ${isCompleted ? `
    <span style="
        font-size:11px;
        color:#64748b;
    ">
        Completed: ${formatDate(cycle.completed_at)}
    </span>
` : ""}
                                        </span>

                                        <div style="
    min-width:105px;
    display:flex;
    flex-direction:column;
    gap:5px;
">
    <div style="
        display:flex;
        justify-content:space-between;
        font-size:11px;
        color:#26364d;
    ">
        <strong>Coverage</strong>
        <strong>${coverage}%</strong>
    </div>

    <div style="
        height:7px;
        width:100%;
        background:#e2e8f0;
        border-radius:10px;
        overflow:hidden;
    ">
        <div style="
            height:100%;
            width:${Math.min(100, Math.max(0, coverage))}%;
            background:${isCompleted ? "#16a34a" : "#3b82f6"};
            border-radius:10px;
        "></div>
    </div>
</div>

                                        <span style="
                                            font-size:11px;
                                            color:#26364d;
                                        ">
                                            <strong>${measuredPoints}/${totalPoints}</strong>
                                            measurements
                                        </span>

                                        <button
    type="button"
    data-phr-open-project="${cycle.project_id || projectId}"
    data-phr-cycle-id="${cycle.cycle_id}"
    style="
    margin-left:auto;
    padding:5px 9px;
    border:1px solid #dbe5f1;
    border-radius:6px;
    background:#ffffff;
    color:#475569;
    font-size:10px;
    font-weight:600;
    cursor:pointer;
    white-space:nowrap;
"
>
    View Project →
</button>

                                    </div>

                                </div>
                            `;

                                }).join("")}

                    </div>

                </section>
            `;

                            }
                        ).join("");
                    };




                    measurementHistoryContainer.innerHTML = `

    <!-- MEASUREMENT HISTORY SUMMARY -->
    <div style="
        display:grid;
        grid-template-columns:repeat(5,minmax(0,1fr));
        gap:10px;
        margin-bottom:18px;
    ">

        <div class="property-health-dashboard-card" style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px;
            min-width:0;
        ">
            <div style="width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:#eff6ff;color:#3b82f6;display:flex;align-items:center;justify-content:center;font-size:19px;">
                ◈
            </div>
            <div style="min-width:0;">
                <strong style="display:block;font-size:19px;color:#172554;line-height:1.2;">${totalCycles}</strong>
                <span style="font-size:11px;color:#64748b;">Measurement Cycles</span>
            </div>
        </div>

        <div class="property-health-dashboard-card" style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px;
            min-width:0;
        ">
            <div style="width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:#eff6ff;color:#3b82f6;display:flex;align-items:center;justify-content:center;font-size:18px;">
                ▦
            </div>
            <div style="min-width:0;">
                <strong style="display:block;font-size:19px;color:#172554;line-height:1.2;">${homeCycles}</strong>
                <span style="font-size:11px;color:#64748b;">Home Cycles</span>
            </div>
        </div>

        <div class="property-health-dashboard-card" style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px;
            min-width:0;
        ">
            <div style="width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:#ecfdf5;color:#16a34a;display:flex;align-items:center;justify-content:center;font-size:18px;">
                ♙
            </div>
            <div style="min-width:0;">
                <strong style="display:block;font-size:19px;color:#172554;line-height:1.2;">${professionalCycles}</strong>
                <span style="font-size:11px;color:#64748b;">Professional Cycle</span>
            </div>
        </div>

        <div class="property-health-dashboard-card" style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px;
            min-width:0;
        ">
            <div style="width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:#eff6ff;color:#3b82f6;display:flex;align-items:center;justify-content:center;font-size:18px;">
                ▥
            </div>
            <div style="min-width:0;">
                <strong style="display:block;font-size:19px;color:#172554;line-height:1.2;">${totalMeasurements}</strong>
                <span style="font-size:11px;color:#64748b;">Total Measurements</span>
            </div>
        </div>

        <div class="property-health-dashboard-card" style="
            display:flex;
            align-items:center;
            gap:10px;
            padding:12px;
            min-width:0;
        ">
            <div style="width:34px;height:34px;flex:0 0 34px;border-radius:50%;background:#ecfdf5;color:#16a34a;display:flex;align-items:center;justify-content:center;font-size:18px;">
                ✓
            </div>
            <div style="min-width:0;">
                <strong style="display:block;font-size:19px;color:#172554;line-height:1.2;">${latestCoverage}%</strong>
                <span style="font-size:11px;color:#64748b;">Latest Coverage</span>
            </div>
        </div>

    </div>

    <!-- MEASUREMENT HISTORY FILTERS -->
    <div id="phrMeasurementHistoryFilters"
         class="phr-measurement-history-filters"
         style="
            display:grid;
            grid-template-columns:minmax(150px,1.5fr) auto repeat(3,minmax(110px,1fr)) auto;
            gap:9px;
            align-items:center;
            margin-bottom:22px;
         ">

        <input
            type="search"
            id="phrMeasurementSearch"
            placeholder="Search cycles..."
            style="width:100%;min-width:0;"
        >

        <button
            type="button"
            id="phrMeasurementSearchButton"
            class="btn btn-primary"
        >
            Search
        </button>

        <select id="phrMeasurementSource" style="width:100%;">
            <option value="all">All Sources</option>
            <option value="home">Home</option>
            <option value="professional">Professional</option>
        </select>

        <select id="phrMeasurementStatus" style="width:100%;">
            <option value="all">All Statuses</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
        </select>

        <select id="phrMeasurementDateRange" style="width:100%;">
            <option value="all">All Time</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
        </select>

        <button
            type="button"
            id="phrMeasurementResetFilters"
            class="btn btn-secondary"
        >
            Reset
        </button>

    </div>

    <!-- HOME MEASUREMENT CYCLES -->
    <div class="property-health-dashboard-section-title"
         style="
            margin-bottom:12px;
            font-size:11px;
            letter-spacing:1.2px;
         ">
        HOME MEASUREMENT CYCLES
    </div>

    <div id="phrMeasurementCyclesList">
        ${renderMeasurementCycleCards(cycles)}
    </div>

`;


                    // ---------------------------------
                    // PHR SIDEBAR — COMPACT COVERAGE TREND
                    // ---------------------------------

                    const insightsContainer =
                        document.getElementById("phrMeasurementInsightsContainer");

                    if (insightsContainer) {

                        const chartCycles = coverageTrendCycles;

                        if (!chartCycles.length) {

                            insightsContainer.innerHTML = `
            <div style="
                padding:8px;
                color:#64748b;
                font-size:11px;
            ">
                Coverage data will appear here.
            </div>
        `;

                        } else {

                            const visibleCycles = chartCycles;

                            insightsContainer.innerHTML = `
            <div style="
                border:1px solid #dbe5f2;
                border-radius:9px;
                padding:8px 9px 6px;
                background:#ffffff;
            ">

                <div style="
                    font-size:11px;
                    font-weight:700;
                    color:#334155;
                    margin-bottom:5px;
                ">
                    Coverage Trend
                </div>

                <div style="
    overflow-x:auto;
    overflow-y:hidden;
    width:100%;
    padding-bottom:5px;
">
    <div style="
        display:grid;
        grid-template-columns:repeat(${visibleCycles.length}, 54px);
        gap:8px;
        min-width:max-content;
        height:88px;
        align-items:end;
    ">

                    ${visibleCycles.map(cycle => {

                                const coverage = Math.max(
                                    0,
                                    Math.min(
                                        100,
                                        Number(cycle.completion.overall_percent)
                                    )
                                );

                                const status = cycle.cycle_status || "";

                                const barColor =
                                    status === "completed"
                                        ? "#55d879"
                                        : status === "in_progress"
                                            ? "#45a3f5"
                                            : "#9edcf4";

                                const dateValue =
                                    cycle.completed_at || cycle.started_at;

                                const dateLabel = dateValue
                                    ? new Date(dateValue).toLocaleDateString("en-GB", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric"
                                    })
                                    : "—";

                                const statusLabel =
                                    status === "completed"
                                        ? "Completed"
                                        : status === "in_progress"
                                            ? "In Progress"
                                            : status === "cancelled"
                                                ? "Cancelled"
                                                : "—";

                                return `
                            <div style="
                                min-width:0;
                                height:100%;
                                display:flex;
                                flex-direction:column;
                                align-items:center;
                                justify-content:flex-end;
                            ">

                                <div style="
                                    font-size:10px;
                                    font-weight:700;
                                    color:#1e293b;
                                    margin-bottom:4px;
                                ">
                                    ${coverage.toFixed(0)}%
                                </div>

                                <div style="
                                    width:100%;
                                    max-width:46px;
                                    height:44px;
                                    display:flex;
                                    align-items:flex-end;
                                ">
                                    <div style="
                                        width:100%;
                                        height:${Math.max(3, coverage * 0.44)}px;
                                        background:${barColor};
                                        border-radius:4px 4px 0 0;
                                    "></div>
                                </div>

                                <div style="
                                    margin-top:4px;
                                    font-size:9px;
                                    font-weight:700;
                                    color:#334155;
                                    white-space:nowrap;
                                ">
                                    Cycle #${Number(cycle.cycle_number)}
                                </div>

                                <div style="
                                    font-size:8px;
                                    color:#64748b;
                                    white-space:nowrap;
                                ">
                                    ${dateLabel}
                                </div>

                                <div style="
    font-size:8px;
    font-weight:700;
    color:${status === "completed"
                                        ? "#16A34A"
                                        : status === "in_progress"
                                            ? "#2563EB"
                                            : "#94A3B8"
                                    };
    white-space:nowrap;
">
    ${statusLabel}
</div>

                            </div>
                        `;
                            }).join("")}
                </div>
            </div>
        </div>
        `;
                        }
                    }

                    // ---------------------------------
                    // PHR SIDEBAR — MEASUREMENT SOURCES
                    // ---------------------------------

                    const sourcesContainer =
                        document.getElementById("phrMeasurementSourcesContainer");

                    if (sourcesContainer) {

                        const homeMeasurementCount = totalMeasurements;

                        sourcesContainer.innerHTML = `
        <div style="
            display:flex;
            align-items:center;
            gap:14px;
            padding:8px 4px;
        ">

           <!-- DONUT CHART -->
<div style="
    width:68px;
    height:68px;
    flex:0 0 68px;
    border-radius:50%;
    background:conic-gradient(
        #86dca0 0deg 360deg
    );
    display:flex;
    align-items:center;
    justify-content:center;
">
    <div style="
        width:56px;
        height:56px;
        border-radius:50%;
        background:#ffffff;
        display:flex;
        flex-direction:column;
        align-items:center;
        justify-content:center;
    ">
        <div style="
            font-size:17px;
            font-weight:700;
            color:#334155;
        ">
            ${homeMeasurementCount}
        </div>

        <div style="
            font-size:6px;
            color:#94a3b8;
        ">
            Measurements
        </div>
    </div>
</div>

            <!-- SOURCE LEGEND -->
            <div style="
                flex:1;
                min-width:0;
                display:flex;
                flex-direction:column;
                gap:12px;
            ">

                <div style="
                    display:flex;
                    align-items:center;
                    gap:7px;
                    font-size:11px;
                ">
                    <span style="
                        width:9px;
                        height:9px;
                        border-radius:50%;
                        background:#55d879;
                        flex:0 0 9px;
                    "></span>

                    <strong style="flex:1;">
                        Home Wellness
                    </strong>

                    <span style="
                        color:#475569;
                        font-weight:700;
                        white-space:nowrap;
                    ">
                        ${homeMeasurementCount} (${homeMeasurementCount > 0 ? "100%" : "—"})
                    </span>
                </div>

                <div style="
                    display:flex;
                    align-items:center;
                    gap:7px;
                    font-size:11px;
                ">
                    <span style="
                        width:9px;
                        height:9px;
                        border-radius:50%;
                        background:#a78bfa;
                        flex:0 0 9px;
                    "></span>

                    <strong style="flex:1;">
                        Professional
                    </strong>

                    <span style="
                        color:#94a3b8;
                        font-size:10px;
                        white-space:nowrap;
                    ">
                        Not connected
                    </span>
                </div>

            </div>
        </div>
    `;
                    }


                    // ---------------------------------
                    // PHR SIDEBAR — MEASUREMENT HISTORY NOTES
                    // ---------------------------------

                    const notesContainer =
                        document.getElementById("phrMeasurementHistoryNotesContainer");

                    if (notesContainer) {

                        const projectName =
                            window.AppState?.project?.name ||
                            window.AppState?.homeProject?.name ||
                            window.homeProjectDisplayName ||
                            "My Property";

                        const allEvents = [...cycles]
                            .map(cycle => {
                                const status = cycle.cycle_status;

                                const eventDate =
                                    status === "completed"
                                        ? cycle.completed_at || cycle.started_at
                                        : cycle.started_at;

                                return {
                                    cycleNumber: cycle.cycle_number,
                                    status,
                                    eventDate,
                                    projectName
                                };
                            })
                            .filter(event => event.eventDate)
                            .sort((a, b) =>
                                new Date(b.eventDate) - new Date(a.eventDate)
                            );

                        const formatEventDate = value =>
                            new Date(value).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                            });

                        const renderHistoryEvents = (showAll = false) => {

                            const visibleEvents = showAll
                                ? allEvents
                                : allEvents.slice(0, 3);

                            notesContainer.innerHTML = allEvents.length
                                ? `
                <div style="
                    display:flex;
                    flex-direction:column;
                    gap:12px;
                    padding:8px 2px 4px;
                ">

                    ${visibleEvents.map((event, index) => {

                                    const isCompleted =
                                        event.status === "completed";

                                    const isInProgress =
                                        event.status === "in_progress";

                                    const eventLabel =
                                        isCompleted
                                            ? "completed"
                                            : isInProgress
                                                ? "started"
                                                : event.status === "cancelled"
                                                    ? "cancelled"
                                                    : event.status || "updated";

                                    const markerColor =
                                        isCompleted
                                            ? "#16A34A"
                                            : isInProgress
                                                ? "#2563EB"
                                                : "#94A3B8";

                                    return `
                            <div style="
                                display:flex;
                                gap:10px;
                                align-items:stretch;
                            ">

                                <div style="
                                    width:14px;
                                    flex:0 0 14px;
                                    display:flex;
                                    flex-direction:column;
                                    align-items:center;
                                ">
                                    <div style="
                                        width:9px;
                                        height:9px;
                                        border-radius:50%;
                                        background:${markerColor};
                                        border:2px solid #ffffff;
                                        box-shadow:0 0 0 1px ${markerColor};
                                        margin-top:3px;
                                    "></div>

                                    ${index < visibleEvents.length - 1 ? `
                                        <div style="
                                            width:1px;
                                            flex:1;
                                            min-height:20px;
                                            background:#dbe5f2;
                                            margin-top:4px;
                                        "></div>
                                    ` : ""}
                                </div>

                                <div style="
                                    flex:1;
                                    min-width:0;
                                ">
                                    <div style="
                                        font-size:11px;
                                        font-weight:700;
                                        color:#1e293b;
                                    ">
                                        Cycle #${event.cycleNumber} ${eventLabel}
                                    </div>

                                    <div style="
                                        font-size:10px;
                                        color:#64748b;
                                        margin-top:3px;
                                    ">
                                        ${formatEventDate(event.eventDate)}
                                        · ${event.projectName}
                                    </div>
                                </div>

                            </div>
                        `;
                                }).join("")}

                    <button
    type="button"
    id="phrMeasurementHistoryToggle"
    style="
        align-self:flex-start;
        border:none;
        background:none;
        padding:5px 0 0;
        color:#2563EB;
        font-size:11px;
        font-weight:700;
        cursor:pointer;
"
>
    ${allEvents.length > 3 && showAll
                                    ? "Show Less ↑"
                                    : "View All History Events →"}
</button>

                </div>
            `
                                : `
                <div style="
                    padding:8px 2px;
                    font-size:11px;
                    color:#64748b;
                ">
                    No measurement history events yet.
                </div>
            `;

                            const toggleButton =
                                notesContainer.querySelector(
                                    "#phrMeasurementHistoryToggle"
                                );

                            toggleButton?.addEventListener("click", () => {
                                renderHistoryEvents(!showAll);
                            });
                        };

                        renderHistoryEvents(false);
                    }


                    // --------------------------------------------------------
                    // MEASUREMENT HISTORY FILTERS
                    // --------------------------------------------------------

                    const searchInput =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementSearch"
                        );

                    const searchButton =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementSearchButton"
                        );

                    const sourceSelect =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementSource"
                        );

                    const statusSelect =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementStatus"
                        );

                    const dateRangeSelect =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementDateRange"
                        );

                    const resetButton =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementResetFilters"
                        );

                    const cyclesList =
                        measurementHistoryContainer.querySelector(
                            "#phrMeasurementCyclesList"
                        );

                    if (
                        searchInput &&
                        searchButton &&
                        sourceSelect &&
                        statusSelect &&
                        dateRangeSelect &&
                        resetButton &&
                        cyclesList
                    ) {

                        const applyMeasurementFilters = () => {

                            const searchTerm =
                                searchInput.value.trim().toLowerCase();

                            const selectedSource = sourceSelect.value;
                            const selectedStatus = statusSelect.value;
                            const selectedRange = dateRangeSelect.value;

                            // Current API provides Home Wellness cycles only.
                            if (selectedSource === "professional") {

                                cyclesList.innerHTML =
                                    "Professional Measurement Cycles are not yet connected.";

                                return;
                            }

                            let cutoffDate = null;

                            if (selectedRange !== "all") {

                                cutoffDate = new Date();

                                cutoffDate.setDate(
                                    cutoffDate.getDate() - Number(selectedRange)
                                );
                            }

                            const filteredCycles = cycles.filter(cycle => {

                                // SOURCE
                                const sourceMatch =
                                    selectedSource === "all" ||
                                    selectedSource === "home";

                                // STATUS
                                const statusMatch =
                                    selectedStatus === "all" ||
                                    cycle.cycle_status === selectedStatus;

                                // DATE RANGE
                                const cycleDate = cycle.started_at
                                    ? new Date(cycle.started_at)
                                    : null;

                                const dateMatch =
                                    !cutoffDate ||
                                    (
                                        cycleDate &&
                                        !Number.isNaN(cycleDate.getTime()) &&
                                        cycleDate >= cutoffDate
                                    );

                                // SEARCH
                                const searchMatch = !searchTerm
                                    ? true
                                    : /^\d+$/.test(searchTerm)
                                        ? String(cycle.cycle_number) === searchTerm
                                        : [
                                            cycle.cycle_status,
                                            cycle.cycle_uid
                                        ]
                                            .join(" ")
                                            .toLowerCase()
                                            .includes(searchTerm);

                                return (
                                    sourceMatch &&
                                    statusMatch &&
                                    dateMatch &&
                                    searchMatch
                                );

                            });

                            cyclesList.innerHTML =
                                renderMeasurementCycleCards(
                                    filteredCycles,
                                    "No Measurement Cycles match your filters."
                                );
                        };

                        searchButton.addEventListener(
                            "click",
                            applyMeasurementFilters
                        );

                        searchInput.addEventListener("keydown", event => {
                            if (event.key === "Enter") {
                                applyMeasurementFilters();
                            }
                        });

                        sourceSelect.addEventListener(
                            "change",
                            applyMeasurementFilters
                        );

                        statusSelect.addEventListener(
                            "change",
                            applyMeasurementFilters
                        );

                        dateRangeSelect.addEventListener(
                            "change",
                            applyMeasurementFilters
                        );

                        resetButton.addEventListener("click", () => {

                            searchInput.value = "";
                            sourceSelect.value = "all";
                            statusSelect.value = "all";
                            dateRangeSelect.value = "all";

                            applyMeasurementFilters();
                        });

                    }
                } catch (error) {

                    console.error(
                        "[PHR] Measurement History loading error:",
                        error
                    );

                    measurementHistoryContainer.textContent =
                        "Measurement History could not be loaded.";
                }

            })();

        }
    }
}

function openPropertyHealthDashboard() {
    const view = document.getElementById(
        "propertyHealthDashboardView"
    );

    document.body.classList.add("phr-dashboard-open");

    if (!view) {
        console.warn(
            "Property Health Dashboard view not found."
        );
        return;
    }

    // Show the main Home Wellness navigation in PHR.
    document.getElementById("myWellnessSidebar")
        ?.classList.add("is-visible");

    // Hide the legacy project workflow sidebar.
    document.getElementById("panel")
        ?.classList.add("my-wellness-sidebar-hidden");

    // ----------------------------------------------------
    // CLOSE PROPERTY HEALTH RECORD POPUP
    // ----------------------------------------------------

    if (typeof closePropertyHealthRecord === "function") {
        closePropertyHealthRecord();
    }

    // ----------------------------------------------------
    // POPULATE DASHBOARD
    // ----------------------------------------------------

    if (typeof populatePropertyHealthDashboard === "function") {
        populatePropertyHealthDashboard();
        initPropertyHealthDashboardTabs();
    }

    // ----------------------------------------------------
    // HIDE MY WELLNESS DASHBOARD
    // ----------------------------------------------------

    const wellnessDashboard = document.getElementById(
        "myWellnessDashboard"
    );

    if (wellnessDashboard) {
        wellnessDashboard.hidden = true;
        wellnessDashboard.style.display = "none";
    }

    // ----------------------------------------------------
    // HIDE NORMAL HOME WORKSPACE ELEMENTS
    // SAVE THEIR PREVIOUS DISPLAY STATE
    // ----------------------------------------------------

    const elementsToHide = [
        document.getElementById("projectHeader"),
        document.getElementById("homeWorkflowBar"),
        document.getElementById("homeCurrentFloorCard"),
        document.getElementById("homeEmptyPlanState"),
        document.querySelector(".canvas-area")
    ];

    elementsToHide.forEach(element => {
        if (!element) {
            return;
        }

        if (
            element.dataset.dashboardPreviousDisplay ===
            undefined
        ) {
            element.dataset.dashboardPreviousDisplay =
                element.style.display;
        }

        element.style.display = "none";
    });

    // ----------------------------------------------------
    // SHOW PROPERTY HEALTH DASHBOARD
    // ----------------------------------------------------

    view.hidden = false;
    view.style.display = "block";

    // ----------------------------------------------------
    // EDIT PROPERTY PROFILE BUTTON
    // ----------------------------------------------------

    const editProfileButton = document.getElementById(
        "phrEditProfileButton"
    );

    if (editProfileButton) {
        editProfileButton.onclick = () => {
            if (typeof openCreateProjectNamePopup === "function") {
                openCreateProjectNamePopup("home", {
                    mode: "edit"
                });
            } else {
                console.error(
                    "openCreateProjectNamePopup function not found."
                );
            }
        };
    }

    // Activate Property Health Record navigation.
    document.querySelectorAll("[data-home-nav]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.homeNav === "property-record"
        );
    });

    // ----------------------------------------------------
    // UPDATE PROPERTY TITLE
    // ----------------------------------------------------

    const property =
        window.AppState?.property ||
        window.AppState?.homeProject ||
        window.AppState?.project ||
        {};

    const title = document.getElementById(
        "propertyHealthDashboardViewTitle"
    );

    if (title) {
        title.textContent =
            property.name ||
            window.homeProjectDisplayName ||
            "My Property";
    }

    const subtitle = document.getElementById(
        "propertyHealthDashboardViewSubtitle"
    );

    if (subtitle) {
        subtitle.textContent =
            "Your property's personal health record";
    }

    // ----------------------------------------------------
    // UPDATE MAIN WORKSPACE HEADER
    // ----------------------------------------------------

    const projectTitle = document.getElementById(
        "projectWorkspaceTitle"
    );

    if (projectTitle) {
        projectTitle.textContent = "Property Health Record";
    }

    // ----------------------------------------------------
    // SCROLL TO DASHBOARD
    // ----------------------------------------------------

    view.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function initPropertyHealthDashboardTabs() {

    const view = document.getElementById(
        "propertyHealthDashboardView"
    );

    if (!view || view.dataset.phrTabsInitialized === "true") {
        return;
    }

    view.dataset.phrTabsInitialized = "true";

    view.addEventListener("click", function (event) {

        const tab = event.target.closest("[data-phr-tab]");

        if (!tab || !view.contains(tab)) {
            return;
        }

        const target = tab.dataset.phrTab;

        const tabs = view.querySelectorAll("[data-phr-tab]");
        const panels = view.querySelectorAll("[data-phr-panel]");
        const sidebarPanels = view.querySelectorAll("[data-phr-sidebar]");

        // MAIN TAB NAVIGATION
        tabs.forEach(function (item) {

            const isActive = item === tab;

            item.classList.toggle("active", isActive);
            item.setAttribute(
                "aria-selected",
                isActive ? "true" : "false"
            );

        });

        // MAIN CONTENT PANELS
        panels.forEach(function (panel) {

            const isActive = panel.dataset.phrPanel === target;

            panel.hidden = !isActive;
            panel.classList.toggle("active", isActive);

        });

        // RIGHT SIDEBAR PANELS
        sidebarPanels.forEach(function (panel) {

            const isActive = panel.dataset.phrSidebar === target;

            panel.hidden = !isActive;
            panel.classList.toggle("active", isActive);

        });

    });
}

function closePropertyHealthDashboard() {

    const view =
        document.getElementById(
            "propertyHealthDashboardView"
        );

    if (view) {
        view.style.display =
            "none";
    }


    /*
     * ----------------------------------------------------
     * RESTORE EXACT PREVIOUS HOME STATE
     * ----------------------------------------------------
     */

    const elementsToRestore = [
        document.getElementById(
            "homeWorkflowBar"
        ),

        document.getElementById(
            "homeCurrentFloorCard"
        ),

        document.getElementById(
            "homeEmptyPlanState"
        ),

        document.querySelector(
            ".canvas-area"
        )
    ];

    elementsToRestore.forEach(
        element => {

            if (!element) {
                return;
            }

            /*
            * HOME EMPTY PLAN STATE
            *
            * Never restore this blindly.
            * If the current Home project already has
            * a floor plan / rendered canvas, the empty
            * floor-plan prompt must remain hidden.
            */

            if (
                element.id ===
                "homeEmptyPlanState"
            ) {

                element.style.display =
                    "none";

                delete element.dataset
                    .dashboardPreviousDisplay;

                return;
            }


            /*
            * Restore all other Home elements
            * to their previous state.
            */

            if (
                element.dataset
                    .dashboardPreviousDisplay
                !== undefined
            ) {

                element.style.display =
                    element.dataset
                        .dashboardPreviousDisplay;

                delete element.dataset
                    .dashboardPreviousDisplay;

            }

        }
    );
}



// ============================================================
// EXPORTS
// ============================================================

window.openPropertyHealthDashboard =
    openPropertyHealthDashboard;

window.refreshPropertyHealthDashboard = function () {

    if (typeof populatePropertyHealthDashboard === "function") {
        populatePropertyHealthDashboard();
    }

    if (typeof initPropertyHealthDashboardTabs === "function") {
        initPropertyHealthDashboardTabs();
    }

};

// ============================================================
// OPEN PROPERTY HEALTH RECORD FROM BILLING
// ============================================================

window.openHomePropertyPHR = async function (projectId) {

    if (!projectId) {
        console.error(
            "❌ PHR NAVIGATION: PROJECT ID MISSING"
        );
        return;
    }

    const selectedProjectId = String(projectId);

    console.log(
        "🏠 OPEN PROPERTY PHR FROM BILLING",
        selectedProjectId
    );

    try {

        // ----------------------------------------------------
        // 1. ENSURE HOME WORKSPACE
        // ----------------------------------------------------

        if (window.AppMode?.current !== "home") {

            await setAppMode("home");

        }

        if (window.AppMode?.current !== "home") {

            throw new Error(
                "Home Workspace could not be activated."
            );

        }

        // ----------------------------------------------------
        // 2. LOAD THE SELECTED PROPERTY PROJECT
        // ----------------------------------------------------

        const loaded =
            await window.loadProject(selectedProjectId);

        if (!loaded) {

            throw new Error(
                `Could not load Home Project ${selectedProjectId}`
            );

        }

        const homeProject =
            window.AppState?.homeProject;

        const loadedId = String(
            homeProject?.project_id ??
            homeProject?.id ??
            ""
        );

        if (loadedId !== selectedProjectId) {

            throw new Error(
                `Project mismatch. Expected ${selectedProjectId}, loaded ${loadedId}`
            );

        }

        // ----------------------------------------------------
        // 3. VERIFY PROPERTY / ASSESSMENT CONTEXT
        // ----------------------------------------------------

        const property =
            window.AppState?.property;

        const assessment =
            window.AppState?.propertyAssessment;

        if (
            !property?.id ||
            !property?.propertyHealthRecordId ||
            !assessment?.id ||
            assessment.propertyId !== property.id ||
            assessment.propertyHealthRecordId !==
            property.propertyHealthRecordId
        ) {

            throw new Error(
                "Property / Assessment / PHR relationship is invalid."
            );

        }

        console.log(
            "✅ BILLING PROPERTY CONTEXT VERIFIED",
            {
                projectId: loadedId,
                propertyId: property.id,
                assessmentId: assessment.id,
                phrId: property.propertyHealthRecordId
            }
        );

        // ----------------------------------------------------
        // 4. OPEN EXISTING PHR SCREEN
        // ----------------------------------------------------

        window.openPropertyHealthDashboard();

    }
    catch (error) {

        console.error(
            "❌ OPEN PROPERTY PHR FAILED",
            error
        );

        alert(
            "Unable to open this Property Health Record. Please try again."
        );

    }
};

window.closePropertyHealthDashboard =
    closePropertyHealthDashboard;


window.openPropertyHealthRecord =
    openPropertyHealthRecord;

window.closePropertyHealthRecord =
    closePropertyHealthRecord;

// =====================
// 🔥 PREMIUM MODAL
// =====================

function showPremiumModal() {

    alert(

        "Premium report system coming next.\n\n" +

        "Includes:\n" +

        "• Full heatmaps\n" +
        "• Sleep optimization\n" +
        "• Room wellness analysis\n" +
        "• Personalized recommendations\n" +
        "• PDF export"
    );
}

// =====================
// 🔥 ADVANCED SOURCES
// =====================

function toggleAdvancedSources() {

    const el =
        document.getElementById(
            "advancedSources"
        );

    if (!el) {
        return;
    }

    const isHidden =

        getComputedStyle(el)
            .display ===
        "none";

    el.style.display =

        isHidden
            ? "block"
            : "none";

    // 🔥 FORCE SIDEBAR RECALC

    requestAnimationFrame(() => {

        const panel =
            document.getElementById(
                "panel"
            );

        if (panel) {

            panel.scrollTop += 1;
        }
    });
}

// =====================
// 🔥 WORKSPACE MENU
// =====================

function toggleWorkspaceMenu() {

    const menu =
        document.getElementById(
            "workspaceMenu"
        );

    const button =
        document.getElementById(
            "workspaceSwitcherBtn"
        );

    const chevron =
        button?.querySelector(
            ".workspace-switcher-chevron"
        );

    if (!menu) {
        return;
    }

    const isOpen =
        menu.style.display === "block";

    closeUserMenu();

    menu.style.display =
        isOpen
            ? "none"
            : "block";

    if (button) {
        button.classList.toggle(
            "menu-open",
            !isOpen
        );
        button.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );
    }

    if (chevron) {
        chevron.textContent =
            !isOpen ? "▲" : "▼";
    }
}

function closeWorkspaceMenu() {

    const menu =
        document.getElementById(
            "workspaceMenu"
        );

    const button =
        document.getElementById(
            "workspaceSwitcherBtn"
        );

    const chevron =
        button?.querySelector(
            ".workspace-switcher-chevron"
        );

    if (menu) {
        menu.style.display = "none";
    }

    if (button) {
        button.classList.remove(
            "menu-open"
        );
        button.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    if (chevron) {
        chevron.textContent = "▼";
    }
}

window.toggleWorkspaceMenu =
    toggleWorkspaceMenu;

window.closeWorkspaceMenu =
    closeWorkspaceMenu;


// =====================
// 👤 USER ACCOUNT MENU
// =====================

function toggleUserMenu() {

    const menu =
        document.getElementById(
            "userAccountMenu"
        );

    const button =
        document.getElementById(
            "userAccountBtn"
        );

    const chevron =
        button?.querySelector(
            ".user-account-chevron"
        );

    if (!menu) {
        return;
    }

    const isOpen =
        menu.style.display === "block";

    closeWorkspaceMenu();

    menu.style.display =
        isOpen
            ? "none"
            : "block";

    if (button) {
        button.classList.toggle(
            "menu-open",
            !isOpen
        );
        button.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );
    }

    if (chevron) {
        chevron.textContent =
            !isOpen ? "▲" : "▼";
    }
}

function closeUserMenu() {

    const menu =
        document.getElementById(
            "userAccountMenu"
        );

    const button =
        document.getElementById(
            "userAccountBtn"
        );

    const chevron =
        button?.querySelector(
            ".user-account-chevron"
        );

    if (menu) {
        menu.style.display = "none";
    }

    if (button) {
        button.classList.remove(
            "menu-open"
        );
        button.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    if (chevron) {
        chevron.textContent = "▼";
    }
}

window.toggleUserMenu =
    toggleUserMenu;

window.closeUserMenu =
    closeUserMenu;

// =====================
// 🖱️ CLOSE MENUS ON OUTSIDE CLICK
// =====================

document.addEventListener(
    "click",
    (event) => {

        const clickedWorkspace =
            event.target.closest(
                ".workspace-selector"
            );

        const clickedUser =
            event.target.closest(
                ".user-selector"
            );

        if (
            clickedWorkspace ||
            clickedUser
        ) {
            return;
        }

        closeWorkspaceMenu();
        closeUserMenu();
    }
);

// =====================
// 🔥 EXPORT
// =====================

window.toggleAdvancedSources =
    toggleAdvancedSources;

window.setAppMode =
    setAppMode;

window.isHomeMode =
    isHomeMode;

window.isBusinessMode =
    isBusinessMode;

window.updateModeUI =
    updateModeUI;

window.updateAppGuideText =
    updateAppGuideText;

// =====================
// 🔥 GUIDE DISPATCHER
// =====================

window.updateGuideText = function () {

    if (AppMode.current === "business") {

        window.updateBusinessGuideText?.();

    } else {

        window.updateAppGuideText?.();

    }

};

window.updateWellnessCard =
    updateWellnessCard;

window.showPremiumModal =
    showPremiumModal;

window.loadBusinessDemoExperience =
    loadBusinessDemoExperience;



window.openProfessionalAssessmentsDemo = async function () {
    if (typeof window.loadHomeDemoExperience !== "function") {
        console.warn("loadHomeDemoExperience() is not available.");
        return;
    }

    window.EMFHomeEntrySelected = "professional-demo";

    await window.loadHomeDemoExperience();

    // Hide My Wellness Dashboard navigation in Professional Demo.
    const dashboardButton =
        document.getElementById("btnOpenMyWellnessDashboard");

    if (dashboardButton) {
        dashboardButton.style.display = "none";
    }

    const homeDemoWorkspace =
        document.getElementById("homeDemoWorkspace");

    if (homeDemoWorkspace) {
        homeDemoWorkspace.style.display = "";
    }

    // Show the Professional Preview banner in demo mode.
    document.querySelectorAll(".hd-demo-banner").forEach(banner => {
        banner.style.display = "";
    });


    // Refresh workspace button visibility after the mode switch.
    if (typeof window.updateWorkspaceUI === "function") {
        window.updateWorkspaceUI();
    }

    // Restore the standard Home workspace navigation in Professional Demo.
    const wellnessSidebar =
        document.getElementById("myWellnessSidebar");

    const homeSidebar =
        document.getElementById("panel");

    const projectHeader =
        document.getElementById("projectHeader");

    if (wellnessSidebar) {
        wellnessSidebar.classList.remove("is-visible");
    }

    if (homeSidebar) {
        homeSidebar.classList.remove("my-wellness-sidebar-hidden");
        homeSidebar.style.display = "";
    }

    if (projectHeader) {
        projectHeader.style.display = "";
    }

    // Keep My Wellness Dashboard button hidden in Professional Demo.
    if (
        window.EMFHomeDemo === true &&
        window.EMFHomeEntrySelected === "professional-demo"
    ) {
        const dashboardButton =
            document.getElementById("btnOpenMyWellnessDashboard");

        if (dashboardButton) {
            dashboardButton.style.setProperty(
                "display",
                "none",
                "important"
            );
        }
    }

    // Apply the correct active state after the workspace UI refresh.
    document.getElementById("workspaceProfessionalDemoButton")
        ?.classList.add("active");

    document.getElementById("workspaceProfessionalDemoButton")
        ?.setAttribute("aria-pressed", "true");

    document.getElementById("workspaceHomeWellnessButton")
        ?.classList.remove("active");

    document.getElementById("workspaceHomeWellnessButton")
        ?.setAttribute("aria-pressed", "false");

    document.getElementById("workspaceBusinessButton")
        ?.classList.remove("active");

    document.getElementById("workspaceBusinessButton")
        ?.setAttribute("aria-pressed", "false");

    document.getElementById("workspaceHomeButton")
        ?.classList.remove("active");

    document.getElementById("workspaceHomeButton")
        ?.setAttribute("aria-pressed", "false");
};


// MY_WELLNESS_NAV_HOME_HANDLER
window.openMyWellnessDashboard = openMyWellnessDashboard;


function initMyWellnessNavigation() {

    document.querySelectorAll('[data-home-nav="home"]').forEach(button => {
        button.addEventListener("click", () => {
            window.returnToHomeWorkspace?.();
        });
    });

    // PHR: CHANGE CURRENT HOME PROJECT
    const changeProjectButton =
        document.getElementById("phrChangeProjectBtn");

    changeProjectButton?.addEventListener("click", () => {

        const currentProject =
            window.AppState?.homeProject ||
            window.AppState?.project ||
            {};

        const propertyId =
            currentProject.propertyId ||
            window.AppState?.property?.id;

        if (!propertyId) {
            console.error(
                "PHR PROJECT SELECT: PROPERTY ID NOT FOUND"
            );
            return;
        }

        window.openProjectMenu?.(propertyId);
    });
}


if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMyWellnessNavigation, { once: true });
} else {
    initMyWellnessNavigation();
}
// END MY_WELLNESS_NAV_HOME_HANDLER

// ==================================================
// OPEN REAL HOME WORKSPACE
// Used by "Your access and plans" only.
// ==================================================

window.openRealHomeWorkspace = async function () {
    console.log("🏠 OPEN REAL HOME WORKSPACE");

    window.EMFHomeDemo = false;
    window.EMFHomeEntrySelected = "home-wellness";

    document.body.classList.remove("home-demo-active");

    localStorage.setItem("workspaceMode", "home");

    if (typeof window.setAppMode !== "function") {
        console.error("setAppMode() is not available.");
        return;
    }

    await window.setAppMode("home", {
        showProjectStart: true,
        skipProjectRestore: false
    });
};

// ==================================================
// RETURN TO HOME WORKSPACE
// ==================================================

window.returnToHomeWorkspace = async function () {

    // Close Home Wellness Settings before restoring the workspace.
    if (typeof window.closeHomeSettings === "function") {
        window.closeHomeSettings();
    }

    // Clear Professional Assessment workspace marker when returning Home.
    sessionStorage.removeItem("requestedWorkspace");

    // Clear Explore Demo selection when returning to real Home.
    window.EMFExploreSelection = null;
    updateExploreMenuActiveState();

    window.EMFHomeEntrySelected = "home-wellness";
    window.EMFHomeDemo = false;
    window.EMFBusinessDemo = false;
    window.EMFHomeEntrySelected = "home-wellness";

    // Leaving Professional Demo: restore normal Home floor controls.
    window.EMFHomeDemo = false;

    const homeProject =
        window.AppState?.homeProject ||
        (
            window.AppMode?.current === "home"
                ? window.AppState?.project
                : null
        );

    // Close PHR overlays before restoring the Home workspace.
    if (typeof window.closePropertyHealthRecord === "function") {
        window.closePropertyHealthRecord();
    }

    if (typeof window.closePropertyHealthDashboard === "function") {
        window.closePropertyHealthDashboard();
    }

    window.myWellnessDashboardOpen = false;

    const dashboard =
        document.getElementById("myWellnessDashboard");

    const startScreen =
        document.getElementById("projectStartScreen");

    const workspaceBody =
        document.querySelector(".business-workspace-body");

    const canvasArea =
        document.querySelector(".canvas-area");

    // Hide My Wellness Dashboard.
    if (dashboard) {
        dashboard.style.display = "none";
        dashboard.hidden = true;
    }

    if (!homeProject) {
        // No active project: return to the Home start screen.
        window.AppState.homeProject = null;
        window.AppState.project = null;
        window.project = null;
        window.currentProjectId = null;

        await openHomeWorkspaceStart();

        if (dashboard) {
            dashboard.style.display = "none";
            dashboard.hidden = true;
        }

        if (startScreen) {
            startScreen.style.display = "flex";
            startScreen.hidden = false;
        }

        if (workspaceBody) {
            workspaceBody.style.display = "flex";
        }

        if (canvasArea) {
            canvasArea.style.display = "none";
        }

        window.updateProjectHeader?.();
        return;
    }

    // Active project: restore the existing Home project.
    await window.setAppMode("home");

    if (dashboard) {
        dashboard.style.display = "none";
        dashboard.hidden = true;
    }

    if (startScreen) {
        startScreen.style.display = "none";
        startScreen.hidden = false;
    }

    if (workspaceBody) {
        workspaceBody.style.display = "";
    }

    if (canvasArea) {
        canvasArea.style.display = "";
    }

    // Refresh Home workspace UI.
    window.updateProjectHeader?.();
    window.updateWorkspaceUI?.();

    window.renderHomeFloorTabs?.();
    window.renderHomeCurrentFloorCard?.();

    // Keep the Dashboard hidden after UI refresh.
    if (dashboard) {
        dashboard.style.display = "none";
        dashboard.hidden = true;
    }
    // Refresh Home Assessment only when Home workspace is active.
    requestAnimationFrame(() => {
        if (window.AppMode?.current !== "home") {
            return;
        }

        window.renderHomeCurrentFloorCard?.();
    });
};

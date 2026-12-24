console.error("🔥🔥🔥 API.JS TOP");

console.error(
    "🔥🔥🔥 API.JS EXECUTION START"
);

const API =
    window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1"
        ? "http://127.0.0.1:8000"
        : "https://emf-insight.onrender.com";



window.getCurrentProjectId = () =>
    AppState.project?.project_id ??
    AppState.project?.id ??
    currentProjectId ??
    null;

// =====================
// 🔥 AUTH HEADERS
// =====================

function getAuthHeaders() {

    const token =
        localStorage.getItem(
            "token"
        );

    const headers = {

        "Content-Type":
            "application/json"
    };

    if (token) {

        headers.Authorization =
            `Bearer ${token}`;
    }

    return headers;
}

function getAuthHeadersForFormData() {

    const token =
        localStorage.getItem("token");

    const headers = {};

    if (token) {
        headers.Authorization =
            `Bearer ${token}`;
    }

    return headers;
}

// =====================================================
// 🔥 CREATE NEW PROJECT
// =====================================================

async function createProject(options = {}) {

    console.log(
        "================================="
    );

    console.log(
        "🔥 CREATE NEW PROJECT START"
    );

    // ==================================================
    // PROJECT TYPE
    // ==================================================

    const projectType =
        options.type ||
        window.AppMode?.current ||
        "business";

    // ==================================================
    // PHR PROJECT CREATION CONTEXT
    // ==================================================

    const phrProjectCreation =
        projectType === "home" &&
        options.creationContext === "phr_new_project";

    const phrDuplicateProject =
        projectType === "home" &&
        options.creationContext === "phr_duplicate_project";

    const isPhrProjectCreation =
        phrProjectCreation ||
        phrDuplicateProject;

    if (isPhrProjectCreation) {

        if (
            !AppState?.property?.id ||
            !AppState?.property?.propertyHealthRecordId
        ) {
            window.pendingHomeProjectCreation = true;

            await openProjectMenu(null, "properties");

            return;
        }

        if (
            typeof window.PhiIdFactory?.createAssessmentId !== "function"
        ) {
            throw new Error(
                "Assessment ID factory is unavailable."
            );
        }
    }

    console.log("CREATE PROJECT FLOW:", {
        projectType,
        confirmed: options.confirmed
    });

    if (!options.confirmed) {
        console.log("ABOUT TO OPEN CREATE PROJECT POPUP:", projectType);
        openCreateProjectNamePopup(projectType, options);
        console.log("CREATE PROJECT POPUP CALL FINISHED");
        return;
    }

    const propertyName =
        String(options.name || "").trim();

    if (!propertyName) {
        return;
    }

    const projectName =
        projectType === "home" && !isPhrProjectCreation
            ? "Initial Home Assessment"
            : propertyName;

    // ==================================================
    // 🔥 HOME PROPERTY PROFILE
    // ==================================================

    const propertyProfile =
        projectType === "home"
            ? (
                options.propertyProfile ||
                {}
            )
            : {};



    // ==================================================
    // CANONICAL PROPERTY + PHR + ASSESSMENT
    // ==================================================
    if (
        projectType === "home" &&
        window.AppState?.property &&
        !isPhrProjectCreation
    ) {

        // NEW PROPERTY
        AppState.property.id =
            window.PhiIdFactory
                ?.createPropertyId?.();

        // NEW PROPERTY HEALTH RECORD
        AppState.property.propertyHealthRecordId =
            window.PhiIdFactory
                ?.createPropertyHealthRecordId?.();

        AppState.property.createdAt =
            new Date().toISOString();

        AppState.property.name =
            propertyName;

        AppState.property.propertyType =
            propertyProfile.propertyType || "";

        AppState.property.country =
            propertyProfile.country || "";

        AppState.property.city =
            propertyProfile.city || "";

        AppState.property.postalCode =
            propertyProfile.postalCode || "";

        AppState.property.address =
            propertyProfile.address || "";

        AppState.property.houseNumber =
            propertyProfile.houseNumber || "";

        AppState.property.unit =
            propertyProfile.unit || "";

        // NEW CANONICAL ASSESSMENT
        AppState.propertyAssessment.id =
            window.PhiIdFactory
                ?.createAssessmentId?.();

        AppState.propertyAssessment.propertyId =
            AppState.property.id;

        AppState.propertyAssessment.propertyHealthRecordId =
            AppState.property.propertyHealthRecordId;

        AppState.propertyAssessment.type =
            "property";

        AppState.propertyAssessment.assessmentContext =
            "home";
    }

    // ==================================================
    // CREATE PROJECT MODEL WITH CANONICAL IDs
    // ==================================================

    const newProject =
        createProjectModel(
            projectType,
            projectType === "home"
                ? AppState.property.id
                : null,
            projectType === "home"
                ? (
                    isPhrProjectCreation
                        ? window.PhiIdFactory?.createAssessmentId?.()
                        : AppState.propertyAssessment.id
                )
                : null
        );

    // ==================================================
    // PROPERTY → PROJECT LINK
    // ==================================================

    if (projectType === "home") {

        newProject.propertyId =
            AppState.property.id;

        newProject.propertyHealthRecordId =
            AppState.property.propertyHealthRecordId;

        newProject.propertyName =
            AppState.property.name;

        newProject.propertyCreatedAt =
            AppState.property.createdAt;

        newProject.propertyType =
            AppState.property.propertyType;

        newProject.country =
            AppState.property.country;

        newProject.city =
            AppState.property.city;

        newProject.postalCode =
            AppState.property.postalCode;

        newProject.address =
            AppState.property.address;

        newProject.houseNumber =
            AppState.property.houseNumber;

        newProject.unit =
            AppState.property.unit;
    }
    // ==================================================
    // PROJECT NAME
    // ==================================================

    newProject.name =
        projectName;

    // ==================================================
    // SAFETY
    // ==================================================

    if (
        !Array.isArray(
            newProject.floors
        )
    ) {

        newProject.floors =
            [];
    }

    if (
        !Array.isArray(
            newProject.outdoorSources
        )
    ) {

        newProject.outdoorSources =
            [];
    }

    newProject.currentFloorIndex =
        0;

    // ==================================================
    // DEBUG BEFORE SERVER CREATE
    // ==================================================

    console.log("🔥 CREATE PROJECT FUNCTION REACHED", {
        projectType,
        projectName,
        propertyProfile
    });

    console.error(
        "🔥🔥🔥 PROJECT MODEL BEFORE SERVER CREATE",
        {
            projectType,

            projectName,

            propertyId:
                newProject.propertyId,

            propertyHealthRecordId:
                newProject.propertyHealthRecordId,

            propertyCreatedAt:
                newProject.propertyCreatedAt,

            propertyType:
                newProject.propertyType,

            country:
                newProject.country,

            city:
                newProject.city,

            postalCode:
                newProject.postalCode,

            address:
                newProject.address,

            unit:
                newProject.unit,

            floors:
                newProject
                    .floors
                    ?.length || 0,

            firstFloor:
                newProject
                    .floors?.[0]
                    ? {
                        id:
                            newProject
                                .floors[0]
                                .id,

                        name:
                            newProject
                                .floors[0]
                                .name,

                        assessmentContext:
                            newProject
                                .floors[0]
                                .assessmentContext
                    }
                    : null
        }
    );



    console.log(
        "🔥 NEW PROJECT PROPERTY DATA",
        {
            propertyId: newProject.propertyId,
            propertyHealthRecordId: newProject.propertyHealthRecordId,
            propertyCreatedAt: newProject.propertyCreatedAt,
            propertyType: newProject.propertyType,
            country: newProject.country,
            city: newProject.city,
            postalCode: newProject.postalCode,
            address: newProject.address,
            houseNumber: newProject.houseNumber,
            unit: newProject.unit
        }
    );

    // ==================================================
    // CREATE ON SERVER
    // ==================================================

    let res;

    try {

        // ==================================================
        // AUTH DEBUG
        // ==================================================

        console.error(
            "🔥 CREATE AUTH DEBUG",
            {
                headers:
                    getAuthHeaders(),

                token:
                    localStorage.getItem(
                        "token"
                    ),

                userId:
                    localStorage.getItem(
                        "user_id"
                    )
            }
        );

        // ==================================================
        // SERVER CREATE
        // ==================================================

        console.error(
            "🔥 PROJECT POST PROPERTY DATA",
            {
                propertyId:
                    newProject.propertyId,

                propertyName:
                    newProject.propertyName,

                propertyHealthRecordId:
                    newProject.propertyHealthRecordId,

                propertyCreatedAt:
                    newProject.propertyCreatedAt,

                propertyType:
                    newProject.propertyType,

                country:
                    newProject.country,

                city:
                    newProject.city,

                postalCode:
                    newProject.postalCode,

                address:
                    newProject.address,

                unit:
                    newProject.unit
            }
        );


        res =
            await fetch(
                `${API}/projects`,
                {
                    method:
                        "POST",

                    headers:
                        getAuthHeaders(),

                    body:
                        JSON.stringify({

                            name:
                                projectName,

                            type:
                                projectType,

                            data:
                                newProject
                        })
                }
            );

    }
    catch (
    err
    ) {

        console.error(
            "🔥 CREATE PROJECT NETWORK ERROR",
            err
        );

        throw err;
    }

    // ==================================================
    // HTTP ERROR
    // ==================================================

    if (
        !res.ok
    ) {

        let errorData =
            null;

        try {

            errorData =
                await res.json();

        }
        catch (_) {
            // ignore
        }

        console.error(
            "🔥 CREATE PROJECT FAILED",
            {
                status:
                    res.status,

                statusText:
                    res.statusText,

                error:
                    errorData
            }
        );

        throw new Error(
            `Create project failed: ${res.status}`
        );
    }

    // ==================================================
    // RESPONSE
    // ==================================================

    const data =
        await res.json();



    console.log(
        "🔥 CREATE PROJECT RESPONSE",
        data
    );

    // ==================================================
    // SERVER ID
    // ==================================================

    const projectId =
        data.project_id ??
        data.id ??
        data.data?.project_id ??
        data.data?.id;

    if (
        !projectId
    ) {

        console.error(
            "🔥 CREATE PROJECT INVALID RESPONSE",
            data
        );

        throw new Error(
            "Server did not return project ID"
        );
    }

    // ==================================================
    // SERVER ID
    // ==================================================

    newProject.project_id =
        projectId;

    newProject.id =
        projectId;

    // ==================================================
    // CANONICAL PROPERTY / PHR / ASSESSMENT IDS
    // ==================================================

    if (projectType === "home") {

        const canonicalPropertyId =
            data.propertyId ||
            newProject.propertyId;

        const canonicalPhrId =
            data.propertyHealthRecordId;

        const canonicalAssessmentId =
            data.assessmentId ||
            newProject.assessmentId;

        if (!canonicalPropertyId || !canonicalPhrId || !canonicalAssessmentId) {
            throw new Error(
                "Backend did not return complete Home Property IDs"
            );
        }

        // Update project model
        newProject.propertyId =
            canonicalPropertyId;

        newProject.propertyHealthRecordId =
            canonicalPhrId;

        newProject.assessmentId =
            canonicalAssessmentId;

        // Update canonical Property state
        AppState.property.id =
            canonicalPropertyId;

        AppState.property.propertyHealthRecordId =
            canonicalPhrId;

        // Update canonical Home Assessment state
        // Only for normal Property creation.
        // PHR Project Creation has its own Assessment.

        if (!isPhrProjectCreation) {

            AppState.propertyAssessment.id =
                canonicalAssessmentId;

            AppState.propertyAssessment.propertyId =
                canonicalPropertyId;

            AppState.propertyAssessment.propertyHealthRecordId =
                canonicalPhrId;

        }

        console.log(
            "CANONICAL HOME IDS SYNCHRONIZED",
            {
                propertyId: canonicalPropertyId,
                propertyHealthRecordId: canonicalPhrId,
                assessmentId: canonicalAssessmentId
            }
        );
    }

    // ==================================================
    // PROJECT TYPE
    // ==================================================

    newProject.type =
        projectType;

    newProject.projectType =
        projectType;

    // ==================================================
    // PROJECT NAME
    // ==================================================

    newProject.name =
        projectName;

    // ==================================================
    // CURRENT FLOOR
    // ==================================================

    newProject.currentFloorIndex =
        0;

    // ==================================================
    // ACTIVATE PROJECT ONLY OUTSIDE PHR CREATION
    // ==================================================

    if (!isPhrProjectCreation) {

        // ==================================================
        // ACTIVE PROJECT
        // ==================================================

        AppState.project =
            newProject;

        // ==================================================
        // COMPATIBILITY WORKSPACE
        // ==================================================

        if (
            projectType ===
            "home"
        ) {

            AppState.homeProject =
                newProject;

            // RESET PREVIOUS HOME MEASUREMENT UI STATE

            if (window.HomeMeasurements) {
                window.HomeMeasurements.activeLifestyleArea = null;
                window.HomeMeasurements.guidedMeasurementState = null;
                window.HomeMeasurements.selectedHistoricalCycle = null;
            }

            window.EMFWorkspaceExperience = {
                mode: "real",
                workspace: "home",
                projectId: String(projectId)
            };

            AppState.workspaceExperience =
                window.EMFWorkspaceExperience;

            window.EMFHomeDemo = false;

            document.body.classList.remove(
                "home-demo-active"
            );

            window.WorkspaceAccess =
                window.WorkspaceAccess || {};

            window.WorkspaceAccess.mode =
                "home";

        }
        else {

            AppState.businessProject =
                newProject;
        }

        // ==================================================
        // APP MODE
        // ==================================================

        if (
            window.AppMode
        ) {

            window.AppMode.current =
                projectType;
        }

        // ==================================================
        // CURRENT PROJECT ID
        // ==================================================

        currentProjectId =
            projectId;

        // ==================================================
        // PROJECT ID STORAGE
        // ==================================================

        if (
            projectType ===
            "home"
        ) {

            const token =
                localStorage.getItem("token");

            let userId = null;

            try {
                userId =
                    token
                        ? JSON.parse(
                            atob(
                                token.split(".")[1]
                            )
                        ).sub
                        : null;
            } catch (e) {
                console.warn(
                    "⚠️ Could not resolve user ID for Home project storage"
                );
            }

            if (userId) {

                localStorage.setItem(
                    `home_project_id_${userId}`,
                    String(projectId)
                );

                localStorage.setItem(
                    `home_workspace_active_${userId}`,
                    "true"
                );

            }

        }
        else {

            localStorage.setItem(
                "business_project_id",
                String(projectId)
            );
        }

        // ==================================================
        // LEGACY PROJECT ID
        // ==================================================

        localStorage.setItem(
            "project_id",
            String(
                projectId
            )
        );

        localStorage.setItem(
            "workspaceMode",
            projectType
        );


        // ==================================================
        // CLEAR OLD RUNTIME IMAGE
        // ==================================================

        window.planImage =
            null;

        window.currentRoom =
            null;

        window.currentZone =
            null;

        window.selectedSource =
            null;

        window.selectedGridPoint =
            null;

        window.hoveredRoom =
            null;

        window.activeRoom =
            null;

        window.draggingSource =
            null;

        window.roomDrawing =
            false;

        window.gridPreview =
            null;

        window.measurePreview =
            null;


        // ==================================================
        // RESET UI STATE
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


        // ==================================================
        // RESET SCALE TOOL
        // ==================================================

        if (
            window.scaleTool
        ) {

            window.scaleTool.active =
                false;

            window.scaleTool.points =
                [];

            window.scaleTool.calibrated =
                false;

            window.scaleTool.metersPerPixel =
                0;
        }


        // ==================================================
        // RESET OBJECT TOOL
        // ==================================================

        if (
            window.objectTool
        ) {

            window.objectTool.currentType =
                null;
        }


        // ==================================================
        // 🔥 SHOW CORRECT PLAN ACTIONS
        // ==================================================
        //
        // HOME:
        //
        //     homePlanActions
        //         Upload Floor Plan
        //         Take a Photo
        //
        // BUSINESS:
        //
        //     businessPlanActions
        //         Upload Floor Plan
        //         Take a Photo
        //
        // NEVER show both.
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


        // ==================================================
        // HOME
        // ==================================================

        if (
            projectType ===
            "home"
        ) {

            if (
                homePlanActions
            ) {

                homePlanActions.style.display =
                    "block";

                homePlanActions.style.position =
                    "static";

                homePlanActions.style.top =
                    "auto";

                homePlanActions.style.bottom =
                    "auto";

                homePlanActions.style.left =
                    "auto";

                homePlanActions.style.right =
                    "auto";

                homePlanActions.style.height =
                    "auto";

                homePlanActions.style.minHeight =
                    "0";

                homePlanActions.style.maxHeight =
                    "none";

                homePlanActions.style.marginTop =
                    "0";

                homePlanActions.style.marginBottom =
                    "10px";

                homePlanActions.style.boxSizing =
                    "border-box";

                homePlanActions.style.overflow =
                    "visible";
            }


            if (
                businessPlanActions
            ) {

                businessPlanActions.style.display =
                    "none";
            }

        }


        // ==================================================
        // BUSINESS
        // ==================================================

        else {

            if (
                businessPlanActions
            ) {

                businessPlanActions.style.display =
                    "block";

                businessPlanActions.style.position =
                    "static";

                businessPlanActions.style.top =
                    "auto";

                businessPlanActions.style.bottom =
                    "auto";

                businessPlanActions.style.left =
                    "auto";

                businessPlanActions.style.right =
                    "auto";

                businessPlanActions.style.height =
                    "auto";

                businessPlanActions.style.minHeight =
                    "0";

                businessPlanActions.style.maxHeight =
                    "none";

                businessPlanActions.style.marginTop =
                    "0";

                businessPlanActions.style.marginBottom =
                    "10px";

                businessPlanActions.style.boxSizing =
                    "border-box";

                businessPlanActions.style.overflow =
                    "visible";
            }


            if (
                homePlanActions
            ) {

                homePlanActions.style.display =
                    "none";
            }
        }


        // ==================================================
        // SET SCALE REMAINS HIDDEN
        // UNTIL A FLOOR PLAN EXISTS
        // ==================================================

        const scaleBtn =
            projectType === "home"

                ? document.getElementById(
                    "homeBtnScale"
                )

                : document.getElementById(
                    "btnScale"
                );


        if (
            scaleBtn
        ) {

            scaleBtn.style.display =
                "none";
        }


        // ==================================================
        // UI
        // ==================================================

        updateWorkspaceUI?.();

        updateHomeProjectDisplayName?.();

        updateHomeWorkflow?.();

        updateHomeLocks?.();

        updateHomeEmptyPlanState?.();


        if (
            projectType ===
            "home"
        ) {

            renderHomeFloorTabs?.();

        }
        else {

            renderBusinessFloorTabs?.();
        }


        renderFloorTabs?.();

        updateProjectHeader?.();

        updateWorkflowUI?.();

        updateCurrentExposure?.();


        // ==================================================
        // RENDER
        // ==================================================

        resizeCanvasSafe?.();

        requestRender?.();

    }


    // ==================================================
    // HOME → REAL WORKSPACE AFTER PROJECT CREATION
    // ==================================================
    if (
        projectType === "home" &&
        !isPhrProjectCreation &&
        typeof window.setAppMode === "function"
    ) {
        await window.setAppMode("home");
    }

    // ==================================================
    // RESTORE CANONICAL PROPERTY CONTEXT
    // AFTER NEW HOME PROPERTY CREATION
    // ==================================================

    if (
        projectType === "home" &&
        !isPhrProjectCreation &&
        typeof loadHomeProperties === "function"
    ) {
        await loadHomeProperties(
            AppState.property.id
        );
    }

    // ==================================================
    // REFRESH PHR PROJECT LIST
    // ==================================================

    if (
        isPhrProjectCreation &&
        typeof loadProjectList === "function"
    ) {
        await loadProjectList(
            AppState.property.id
        );
    }

    // OPEN PROJECT LIST AFTER SUCCESSFUL CREATION
    if (typeof openProjectMenu === "function") {
        openProjectMenu();
    }

    // ==================================================
    // FINAL DEBUG
    // ==================================================

    console.error(
        "🔥 NEW PROJECT CREATED",
        {
            projectId,

            type:
                projectType,

            name:
                projectName,

            currentProjectId,

            floors:
                newProject
                    .floors
                    ?.length ||
                0,

            rooms:
                newProject
                    .floors
                    ?.reduce(
                        (
                            total,
                            floor
                        ) =>
                            total +
                            (
                                floor.rooms
                                    ?.length ||
                                0
                            ),
                        0
                    ) ||
                0,

            activeProject:
                isPhrProjectCreation
                    ? "UNCHANGED — PHR PROJECT CREATION"
                    : (
                        AppState.project === newProject
                            ? "NEW PROJECT"
                            : "ERROR"
                    )
        }
    );


    console.log(
        "🔥 CREATE NEW PROJECT COMPLETE",
        {
            projectId,
            projectType
        }
    );

    console.log(
        "================================="
    );

    return projectId;
}

// =====================
// 🔥 SAVE PROJECT
// =====================

let projectSaveInFlight = 0;
let projectSaveBatchFailed = false;
let projectLastSavedAt = null;

function updateProjectSaveStatus(status) {

    const container = document.getElementById(
        "projectSaveStatus"
    );

    const statusText = document.getElementById(
        "projectSaveStatusText"
    );

    const lastSaved = document.getElementById(
        "projectLastSaved"
    );

    if (!container || !statusText || !lastSaved) return;

    container.style.display = "flex";

    container.classList.remove(
        "status-saving",
        "status-dirty",
        "status-error"
    );

    if (status === "saving") {

        container.classList.add("status-saving");
        statusText.textContent = "Saving…";
        lastSaved.textContent = "";

    } else if (status === "saved") {

        statusText.textContent = "All changes saved";

        lastSaved.textContent = projectLastSavedAt
            ? `Last saved ${projectLastSavedAt}`
            : "Last saved just now";

    } else if (status === "error") {

        container.classList.add("status-error");
        statusText.textContent = "Save failed";
        lastSaved.textContent = "Please try again";

    }
}

function startProjectSaveStatus() {

    if (projectSaveInFlight === 0) {
        projectSaveBatchFailed = false;
    }

    projectSaveInFlight++;

    updateProjectSaveStatus("saving");
}

function finishProjectSaveStatus(success) {

    if (!success) {
        projectSaveBatchFailed = true;
    }

    projectSaveInFlight = Math.max(
        0,
        projectSaveInFlight - 1
    );

    if (projectSaveInFlight > 0) return;

    if (projectSaveBatchFailed) {
        updateProjectSaveStatus("error");
        return;
    }

    projectLastSavedAt = "just now";

    updateProjectSaveStatus("saved");
}

async function saveProject() {

    const isProfessionalAssessment =
        !!window.professionalAssessmentClientContext &&
        !!window.professionalAssessmentCanvasProject;

    if (isProfessionalAssessment) {
        try {
            const result = await window.saveProfessionalAssessment();

            console.log(
                "[PROFESSIONAL ASSESSMENT] Canvas saved:",
                result
            );

            return true;
        } catch (error) {
            console.error(
                "[PROFESSIONAL ASSESSMENT] Save failed:",
                error
            );

            return false;
        }
    }

    startProjectSaveStatus();

    let saveStatusFinished = false;

    const finishSaveStatus = (success) => {
        if (saveStatusFinished) return;

        saveStatusFinished = true;
        finishProjectSaveStatus(success);
    };

    // =====================
    // ACTIVE PROJECT ID
    // =====================

    const activeProjectId =
        AppState.project
            ?.project_id ??
        AppState.project
            ?.id ??
        currentProjectId ??
        null;

    console.log(
        "🔥 SAVE PROJECT",
        {
            activeProjectId,
            globalProjectId: currentProjectId ?? null
        }
    );

    // ==================================================
    // SAVE MUST NEVER CREATE A PROJECT
    // ==================================================

    if (!activeProjectId) {
        console.warn("⚠️ SAVE SKIPPED — NO ACTIVE PROJECT");
        return false;
    }

    currentProjectId = activeProjectId;

    try {

        console.log("SAVE FLOOR OBJECT");
        console.log(AppState.project.floors[0]);

        console.log("===== APPSTATE BEFORE SAVE =====");

        const floor = AppState.project.floors[0];

        console.log("Floor keys:", Object.keys(floor));
        console.log("Canvas:", floor.canvasWidth, floor.canvasHeight);

        floor.zones.forEach(z => {
            console.log(
                "ZONE:", z.id,
                "keys:", Object.keys(z),
                "grid:", z.grid?.length,
                "gridDetail:", z.gridDetail?.length,
                "measurements:", z.measurements?.length
            );
        });

        // ==================================================
        // PHI PROJECT DATA
        // ==================================================

        const projectData = {

            ...AppState.project,

            // PROPERTY CONTEXT
            propertyId:
                AppState.project.propertyId ||
                AppState.property?.id ||
                null,

            propertyHealthRecordId:
                AppState.project.propertyHealthRecordId ||
                AppState.property?.propertyHealthRecordId ||
                null,

            // PROPERTY LOCATION
            country: AppState.property?.country || "",
            state: AppState.property?.state || "",
            region: AppState.property?.region || "",
            city: AppState.property?.city || "",
            address: AppState.property?.address || "",

            // ASSESSMENT CONTEXT
            assessmentId:
                AppState.project.assessmentId || null,

            assessmentContext:
                AppState.project.assessmentContext || null,

            // FLOORS
            floors: Array.isArray(AppState.project.floors)
                ? AppState.project.floors
                : [],

            // PROJECT ID
            project_id: currentProjectId || null
        };

        // ==================================================
        // DIAGNOSTIC DATA
        // ==================================================

        const room = AppState.project.floors[0]?.rooms?.[0];

        if (room) {
            console.log(
                "ROOM BEFORE JSON",
                JSON.stringify(room.polygon)
            );
        }

        console.log(
            "CANVAS",
            AppState.project.floors[0].canvasWidth,
            AppState.project.floors[0].canvasHeight
        );

        // ==================================================
        // IMAGE DIAGNOSTICS (NON-BLOCKING)
        // ==================================================

        for (const floor of projectData.floors) {

            if (!floor?.imageData) {
                continue;
            }

            const testImg = new Image();

            testImg.onload = () => {
                console.log(
                    "[IMAGE DATA SIZE AT SAVE]",
                    {
                        floor: floor.name,
                        floorId: floor.id,
                        width: testImg.naturalWidth,
                        height: testImg.naturalHeight,
                        imageDataLength: floor.imageData.length
                    }
                );
            };

            testImg.onerror = () => {
                console.warn(
                    "[IMAGE DIAGNOSTIC] Image could not be decoded:",
                    floor.name
                );
            };

            testImg.src = floor.imageData;
        }

        // ==================================================
        // SERIALIZE REQUEST
        // ==================================================

        console.time("[SAVE] JSON stringify");

        const requestBody = JSON.stringify({
            project_id: currentProjectId,
            data: projectData
        });

        console.timeEnd("[SAVE] JSON stringify");

        console.log("[SAVE] Request size:", {
            characters: requestBody.length,
            megabytes: (
                requestBody.length * 2 / 1024 / 1024
            ).toFixed(2)
        });

        // ==================================================
        // SEND REQUEST
        // ==================================================

        console.time("[SAVE] Server request");

        const res = await fetch(
            `${API}/project/save`,
            {
                method: "POST",
                headers: getAuthHeaders(),
                body: requestBody
            }
        );

        console.timeEnd("[SAVE] Server request");

        console.log("[SAVE] HTTP response:", {
            status: res.status,
            ok: res.ok
        });

        // ==================================================
        // PROCESS RESPONSE
        // ==================================================

        console.time("[SAVE] Response JSON");

        const data = await res.json();

        console.timeEnd("[SAVE] Response JSON");

        if (res.ok && data.project_id) {

            currentProjectId = data.project_id;

            localStorage.setItem(
                "project_id",
                currentProjectId
            );

            console.log("PROJECT SAVED");

            finishSaveStatus(true);

            return true;
        }

        console.error(
            "❌ PROJECT SAVE FAILED",
            {
                status: res.status,
                data
            }
        );

        finishSaveStatus(false);

        return false;

    }
    catch (err) {

        console.error(
            "❌ SAVE PROJECT ERROR",
            err
        );

        finishSaveStatus(false);

        return false;
    }
}

async function loadProjectList(propertyId = null) {

    console.log("TEST: loadProjectList CALLED");

    console.log("=================================");
    console.log("🔥 LOAD PROJECT LIST START");

    try {

        const currentMode =
            window.AppMode?.current ||
            "business";

        const popupTitle = document.getElementById("openProjectPopupTitle");
        const popupSubtitle = document.getElementById("openProjectPopupSubtitle");

        if (popupTitle) {
            popupTitle.textContent = currentMode === "home"
                ? "Open Home Wellness Project"
                : "Open Business Survey Project";
        }

        if (popupSubtitle) {
            popupSubtitle.textContent = currentMode === "home"
                ? "Select a Home Wellness project to continue"
                : "Select a Business Survey project to continue";
        }

        console.log(
            "🔥 PROJECT LIST MODE",
            { currentMode }
        );


        const projectListStart =
            performance.now();

        console.log(
            "⏱️ PROJECT LIST REQUEST START"
        );

        const res =
            await fetch(
                `${API}/projects/me`,
                {
                    method: "GET",
                    cache: "no-store",
                    headers: getAuthHeaders()
                }
            );

        console.log(
            "⏱️ PROJECT LIST FETCH DONE",
            Math.round(
                performance.now() -
                projectListStart
            ) + " ms"
        );


        if (!res.ok) {

            console.error(
                "🔥 PROJECT LIST FAILED",
                {
                    status: res.status,
                    statusText: res.statusText
                }
            );

            return [];
        }


        const response =
            await res.json();


        console.log(
            "⏱️ PROJECT LIST JSON DONE",
            Math.round(
                performance.now() -
                projectListStart
            ) + " ms"
        );


        const allProjects =
            Array.isArray(response)
                ? response
                : response.projects ||
                response.data ||
                [];

        console.table(
            allProjects.map(project => ({
                id: project.id ?? project.project_id,
                name: project.name,
                type: project.type,
                projectType: project.project_type ?? project.projectType,
                dataKeys: Object.keys(project.data || {}).join(", "),
                assessmentContext: project.data?.assessmentContext,
                assessmentId: project.data?.assessmentId,
                clientHomeProjectId: project.data?.clientHomeProjectId,
                professionalRequestId: project.data?.professionalRequestId
            }))
        );


        console.log(
            "🔥 ALL PROJECTS FOUND",
            {
                count: allProjects.length,
                projects: allProjects
            }
        );


        function getProjectType(project) {

            const data =
                project?.data &&
                    typeof project.data === "object"
                    ? project.data
                    : {};


            const nestedProject =
                data?.project &&
                    typeof data.project === "object"
                    ? data.project
                    : {};


            const nestedAssessment =
                data?.assessment &&
                    typeof data.assessment === "object"
                    ? data.assessment
                    : {};


            const type =
                project?.type ||
                project?.project_type ||
                project?.projectType ||
                data?.type ||
                data?.project_type ||
                data?.projectType ||
                nestedProject?.type ||
                nestedProject?.project_type ||
                nestedProject?.projectType ||
                nestedAssessment?.type ||
                nestedAssessment?.project_type ||
                nestedAssessment?.projectType ||
                "";


            return String(type)
                .toLowerCase()
                .trim();
        }


        allProjects.forEach(project => {



        });


        /*
         * FILTER BY CURRENT WORKSPACE
         */

        const projects =
            allProjects.filter(project => {

                const projectType =
                    getProjectType(project);

                const matchesWorkspace =
                    projectType === currentMode;

                const matchesProperty =
                    !propertyId ||
                    String(project?.property_id ?? "") ===
                    String(propertyId);

                return (
                    matchesWorkspace &&
                    matchesProperty
                );
            });


        console.log(
            "🔥 PROJECTS AFTER TYPE FILTER",
            {
                mode: currentMode,
                count: projects.length,
                projects
            }
        );


        const container =
            document.getElementById(
                "projects"
            );


        if (!container) {

            console.error(
                "🔥 PROJECT LIST CONTAINER NOT FOUND"
            );

            return projects;
        }


        /*
         * EMPTY STATE
         */

        if (projects.length === 0) {

            const emptyTitle =
                currentMode === "home"
                    ? "No Home Requests yet"
                    : "No Business projects yet";


            const emptySubtitle =
                currentMode === "home"
                    ? "Create your first Home Wellness project."
                    : "Create your first Business Survey project.";


            const newProjectSubtitle =
                currentMode === "home"
                    ? "Start a new Home Wellness project"
                    : "Start a new Business Survey project";


            container.innerHTML = `
        <div class="project-empty-state">

            <div class="project-empty-icon">
                📂
            </div>


            <div class="project-empty-title">
                ${emptyTitle}
            </div>


            <div class="project-empty-subtitle">
                ${emptySubtitle}
            </div>


            <button
                type="button"
                class="project-empty-new-btn"
                onclick="
                    event.preventDefault();
                    event.stopPropagation();

                    closeProjectMenu?.();

                    createProject?.();
                "
            >

                <span class="project-empty-new-icon">
                    ＋
                </span>


                <span class="project-empty-new-content">

                    <span class="project-empty-new-title">
                        New Project
                    </span>

                    <span class="project-empty-new-subtitle">
                        ${newProjectSubtitle}
                    </span>

                </span>

            </button>

        </div>
    `;


            return projects;
        }


        /*
         * SORT
         */

        const sortSelect =
            document.getElementById(
                "projectSortSelect"
            );


        const sortMode =
            sortSelect?.value ||
            "newest";


        function getProjectName(project) {

            const data =
                project?.data &&
                    typeof project.data === "object"
                    ? project.data
                    : {};


            return (
                project?.name ||
                data?.name ||
                (
                    currentMode === "home"
                        ? "Home Wellness Project"
                        : "Business Survey Project"
                )
            );
        }


        function getProjectTimestamp(project) {

            const data =
                project?.data &&
                    typeof project.data === "object"
                    ? project.data
                    : {};


            const value =
                project?.created_at ||
                project?.createdAt ||
                data?.created_at ||
                data?.createdAt ||
                null;


            if (!value) {
                return 0;
            }


            const timestamp =
                new Date(value).getTime();


            return Number.isNaN(timestamp)
                ? 0
                : timestamp;
        }


        function getProjectId(project) {

            return (
                project?.id ??
                project?.project_id ??
                0
            );
        }


        const sortedProjects =
            [...projects].sort(
                (a, b) => {

                    if (
                        sortMode ===
                        "name_asc"
                    ) {

                        return getProjectName(a)
                            .localeCompare(
                                getProjectName(b),
                                undefined,
                                {
                                    sensitivity:
                                        "base"
                                }
                            );
                    }


                    if (
                        sortMode ===
                        "name_desc"
                    ) {

                        return getProjectName(b)
                            .localeCompare(
                                getProjectName(a),
                                undefined,
                                {
                                    sensitivity:
                                        "base"
                                }
                            );
                    }


                    /*
                     * If backend provides created_at,
                     * use it.
                     *
                     * Otherwise fall back to
                     * project ID.
                     */

                    const dateA =
                        getProjectTimestamp(a);

                    const dateB =
                        getProjectTimestamp(b);


                    if (
                        dateA !== 0 ||
                        dateB !== 0
                    ) {

                        if (
                            sortMode ===
                            "oldest"
                        ) {

                            return (
                                dateA -
                                dateB
                            );
                        }

                        return (
                            dateB -
                            dateA
                        );
                    }


                    const idA =
                        Number(
                            getProjectId(a)
                        ) || 0;

                    const idB =
                        Number(
                            getProjectId(b)
                        ) || 0;


                    if (
                        sortMode ===
                        "oldest"
                    ) {

                        return idA - idB;
                    }


                    return idB - idA;
                }
            );


        /*
         * RENDER
         */

        let showAllProjects = false;

        function renderProjectItems() {

            const visibleProjects = showAllProjects
                ? sortedProjects
                : sortedProjects.slice(0, 4);

            container.innerHTML = visibleProjects
                .map(project => {

                    const projectId = getProjectId(project);

                    if (projectId === null || projectId === undefined) {
                        return "";
                    }

                    const projectName = getProjectName(project);

                    const cleanProjectName = String(projectName)
                        .replace(/^[\s🏠🏢🏭🏬🏢📱📡]+\s*/, "")
                        .trim();

                    const projectType = getProjectType(project);
                    const isHome = projectType === "home";



                    const typeLabel = isHome
                        ? "Home Wellness"
                        : "Business Survey";

                    console.log("[PROJECT ORIGIN DEBUG]", project);

                    const clientHomeProjectId =
                        project?.client_home_project_id ?? null;

                    const originProjectHtml =
                        !isHome && clientHomeProjectId
                            ? `
                        <div class="open-project-origin">
                            ↳ Created from Home Project #${clientHomeProjectId}
                        </div>
                    `
                            : "";

                    const createdAt =
                        project?.created_at ||
                        project?.createdAt ||
                        project?.data?.created_at ||
                        project?.data?.createdAt ||
                        "";

                    // ==========================================
                    // NEW PROJECT BADGE — 7 DAYS
                    // ==========================================

                    const projectTimestamp =
                        getProjectTimestamp(project);

                    const now =
                        Date.now();

                    const isNewProject =
                        isHome &&
                        projectTimestamp > 0 &&
                        now >= projectTimestamp &&
                        (now - projectTimestamp) <=
                        7 * 24 * 60 * 60 * 1000;

                    const newBadgeHtml =
                        isNewProject
                            ? `
            <span style="
                display: inline-flex;
                align-items: center;
                margin-left: 8px;
                padding: 3px 7px;
                border-radius: 5px;
                background: #dcfce7;
                color: #15803d;
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.04em;
                vertical-align: middle;
            ">NEW</span>
        `
                            : "";

                    let dateHtml = "";

                    if (createdAt) {
                        let formattedDate = createdAt;
                        const date = new Date(createdAt);

                        if (!Number.isNaN(date.getTime())) {
                            formattedDate = date.toLocaleDateString(
                                undefined,
                                {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric"
                                }
                            );
                        }

                        dateHtml = `
                    <span>${formattedDate}</span>
                `;
                    }

                    return `
                <div
                    class="open-project-item"
                    data-project-id="${projectId}"
                >

                    <div class="open-project-info">

                        <div class="open-project-name">
                           <span class="project-name-text">
    ${cleanProjectName}
</span>
${newBadgeHtml}
                        </div>

                        <div class="open-project-meta">

                            <span>${typeLabel}</span>

                            <span>Project #${projectId}</span>

                            ${dateHtml}

                        </div>

                        ${originProjectHtml}

                    </div>

                    <div class="open-project-actions">

    ${propertyId
                            ? `
                <button
                    type="button"
                    class="project-open-btn"
                    onclick="
                        event.preventDefault();
                        event.stopPropagation();
                        selectProjectForPHR(${projectId});
                    "
                >
                    Select
                </button>
            `
                            : `
                <button
                    type="button"
                    class="project-open-btn"
                    onclick="
                        event.preventDefault();
                        event.stopPropagation();
                        openExistingProject(${projectId});
                    "
                >
                    Open
                </button>

                <button
                    type="button"
                    class="project-rename-btn"
                    onclick="
                        event.preventDefault();
                        event.stopPropagation();
                        renameProjectFromList(${projectId});
                    "
                >
                    Rename
                </button>

                <button
                    type="button"
                    class="project-delete-btn"
                    onclick="
                        event.preventDefault();
                        event.stopPropagation();
                        deleteProjectFromList(${projectId});
                    "
                >
                    Delete
                </button>
            `
                        }

</div>

                </div>
            `;
                })
                .join("");

            // Show More / Show Less
            if (sortedProjects.length > 4) {

                const toggleButton = document.createElement("button");
                toggleButton.type = "button";

                toggleButton.textContent = showAllProjects
                    ? "Show less"
                    : `Show more (${sortedProjects.length - 4})`;

                toggleButton.style.cssText =
                    "margin:12px auto 4px;display:block;" +
                    "border:none;background:transparent;" +
                    "color:#2563eb;font-size:13px;font-weight:600;" +
                    "cursor:pointer;padding:8px 12px;";

                toggleButton.addEventListener("click", () => {
                    showAllProjects = !showAllProjects;
                    renderProjectItems();
                });

                if (showAllProjects) {
                    container.prepend(toggleButton);
                } else {
                    container.appendChild(toggleButton);
                }
            }
            // PHR — CREATE NEW HOME PROJECT
            if (currentMode === "home" && propertyId) {

                const createButton =
                    document.createElement("button");

                createButton.type = "button";
                createButton.textContent =
                    "+ Create New Home Project";

                createButton.style.cssText =
                    "display:block;width:100%;margin-top:16px;" +
                    "padding:12px;border:1px dashed #94a3b8;" +
                    "border-radius:10px;background:#fff;" +
                    "color:#2563eb;font-weight:600;cursor:pointer;";

                createButton.addEventListener("click", () => {

                    // Close PHR Project Switching popup first.
                    closeProjectMenu?.();

                    // Open New Home Project popup.
                    createProject({
                        type: "home",
                        creationContext: "phr_new_project"
                    });

                });

                container.appendChild(createButton);
            }
        }

        renderProjectItems();



        /*
         * SORT CHANGE
         */

        if (sortSelect) {

            if (
                !sortSelect.dataset.bound
            ) {

                sortSelect.dataset.bound =
                    "1";


                sortSelect.addEventListener(
                    "change",
                    () => {

                        loadProjectList();

                    }
                );
            }
        }


        console.log(
            "🔥 PROJECT LIST RENDERED",
            {
                mode: currentMode,
                sortMode,
                count:
                    sortedProjects.length
            }
        );


        return sortedProjects;

    }
    catch (err) {

        console.error(
            "🔥 LOAD PROJECT LIST ERROR",
            err
        );

        return [];
    }
}

/// ==================================================
// HOME WELLNESS — MODAL NAVIGATION VISIBILITY
// ==================================================

window.homeModalNavigationState =
    window.homeModalNavigationState || null;


function hideHomeNavigationForModal() {

    // Only Home Wellness
    if ((window.AppMode?.current || "") !== "home") {
        return;
    }

    // Enable header blur
    document.body.classList.add("home-modal-open");

    if (window.homeModalNavigationState) {
        return;
    }

    const sidebar = document.querySelector(".sidebar");
    const topbar = document.querySelector(".topbar");

    window.homeModalNavigationState = {
        sidebar,
        topbar,

        sidebarDisplay: sidebar?.style.display ?? "",
        topbarDisplay: topbar?.style.display ?? ""
    };

    if (sidebar) {
        sidebar.style.display = "none";
    }

    if (topbar) {
        topbar.style.display = "none";
    }
}


function restoreHomeNavigationAfterModal() {

    // Remove header blur
    document.body.classList.remove("home-modal-open");

    const state = window.homeModalNavigationState;

    if (!state) {
        return;
    }

    if (state.sidebar) {
        state.sidebar.style.display = state.sidebarDisplay;
    }

    if (state.topbar) {
        state.topbar.style.display = state.topbarDisplay;
    }

    window.homeModalNavigationState = null;
}

// =====================================================
// RENAME PROJECT
// =====================================================

let pendingRenameProjectId = null;


function renameProjectFromList(projectId, suppliedName = "") {

    console.log(
        "✏️ RENAME PROJECT:",
        projectId
    );


    // ==================================================
    // FIND PROJECT ITEM
    // ==================================================

    const projectItem =
        document.querySelector(
            `.open-project-item[data-project-id="${projectId}"]`
        );


    // ==================================================
    // GET CURRENT NAME
    // ==================================================

    let currentName =
        String(suppliedName || "").trim();


    if (projectItem) {

        const nameElement =
            projectItem.querySelector(
                ".project-name-text"
            );

        if (nameElement) {

            currentName =
                nameElement.textContent.trim();
        }
    }


    // ==================================================
    // FALLBACK TO ACTIVE PROJECT
    // ==================================================

    if (!currentName) {

        const activeProject =
            AppState?.project;

        if (
            activeProject &&
            String(
                activeProject.project_id ??
                activeProject.projectId ??
                activeProject.id ??
                ""
            ) === String(projectId)
        ) {

            currentName =
                String(
                    activeProject.name || ""
                ).trim();
        }
    }


    if (!currentName) {

        currentName =
            "Project";
    }


    // ==================================================
    // PRESERVE HOME PROPERTY CONTEXT
    // ==================================================

    const selectedPropertyId =
        window.selectedHomeProperty?.property_id || null;

    // ==================================================
    // CLOSE OPEN PROJECT POPUP
    // ==================================================

    closeProjectMenu?.();


    // ==================================================
    // RENAME POPUP ELEMENTS
    // ==================================================

    const popup =
        document.getElementById(
            "renameProjectPopup"
        );

    const input =
        document.getElementById(
            "renameProjectNameInput"
        );

    const saveButton =
        document.getElementById(
            "renameProjectSaveButton"
        );


    if (
        !popup ||
        !input ||
        !saveButton
    ) {

        console.error(
            "❌ RENAME POPUP ELEMENTS NOT FOUND"
        );

        return;
    }


    // ==================================================
    // STORE PROJECT ID
    // ==================================================

    popup.dataset.projectId =
        String(projectId);


    // ==================================================
    // SET CURRENT NAME
    // ==================================================

    input.value =
        currentName;

    // HOME WELLNESS — HIDE NAVIGATION

    hideHomeNavigationForModal();

    // ==================================================
    // SHOW POPUP
    // ==================================================

    popup.style.display =
        "flex";

    popup.setAttribute(
        "aria-hidden",
        "false"
    );


    // ==================================================
    // SAVE FUNCTION
    // ==================================================

    saveButton.onclick =
        async function () {

            const newName =
                String(
                    input.value || ""
                ).trim();


            if (!newName) {

                input.focus();

                return;
            }


            if (newName.length > 120) {

                input.focus();

                return;
            }


            try {

                saveButton.disabled =
                    true;


                const response =
                    await fetch(
                        `${API}/project/${projectId}`,
                        {
                            method: "PATCH",

                            headers: {
                                ...getAuthHeaders(),
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                name: newName
                            })
                        }
                    );

                if (!response.ok) {

                    let message =
                        "Failed to rename project";

                    try {

                        const errorData =
                            await response.json();

                        message =
                            errorData?.detail ||
                            message;

                    }
                    catch (_) { }


                    throw new Error(
                        message
                    );
                }

                // ==================================================
                // UPDATE SELECTED HOME PROPERTY PROJECT DATA
                // ==================================================

                const selectedProperty =
                    window.selectedHomeProperty;

                if (
                    selectedProperty &&
                    Array.isArray(selectedProperty.projects)
                ) {

                    const selectedProject =
                        selectedProperty.projects.find(
                            project =>
                                String(project.id) === String(projectId)
                        );

                    if (selectedProject) {
                        selectedProject.name = newName;
                    }
                }

                // ==================================================
                // UPDATE PROJECT LIST
                // ==================================================

                if (projectItem) {

                    const nameElement =
                        projectItem.querySelector(
                            ".project-name-text"
                        );

                    if (nameElement) {

                        nameElement.textContent =
                            newName;
                    }
                }



                // ==================================================
                // UPDATE ACTIVE PROJECT
                // ==================================================

                const targetProjectId = String(projectId);

                const matchesProject = (project) =>
                    project &&
                    String(
                        project.id ??
                        project.project_id ??
                        project.projectId ??
                        ""
                    ) === targetProjectId;

                if (matchesProject(AppState?.project)) {
                    AppState.project.name = newName;
                }

                // Update Professional Assessment Client Project context.
                const professionalCanvas =
                    window.professionalAssessmentCanvasProject;

                if (
                    professionalCanvas &&
                    String(professionalCanvas.project_id) === targetProjectId
                ) {
                    professionalCanvas.name = newName;
                    professionalCanvas.clientProjectName = newName;

                    if (window.professionalAssessmentClientContext) {
                        window.professionalAssessmentClientContext.clientProjectName =
                            newName;
                    }
                }

                if (matchesProject(AppState?.homeProject)) {
                    AppState.homeProject.name = newName;
                }

                if (matchesProject(AppState?.businessProject)) {
                    AppState.businessProject.name = newName;
                }

                // ==================================================
                // REFRESH UI
                // ==================================================

                window.updateWorkspaceUI?.();

                window.updateHomeProjectDisplayName?.();

                window.updateHomeEmptyPlanState?.();

                window.updateProjectHeader?.();


                // ==================================================
                // CLOSE POPUP
                // ==================================================

                closeRenameProjectPopup?.();

                // ==================================================
                // REOPEN HOME PROJECT LIST
                // ==================================================

                if (
                    selectedPropertyId &&
                    (window.AppMode?.current || "") === "home" &&
                    typeof openProjectMenu === "function"
                ) {
                    await openProjectMenu(selectedPropertyId);
                }


                console.log(
                    "✏️ PROJECT RENAMED:",
                    {
                        projectId,
                        newName
                    }
                );

            }
            catch (error) {

                console.error(
                    "❌ RENAME PROJECT FAILED:",
                    error
                );

                alert(
                    error?.message ||
                    "Failed to rename project"
                );
            }
            finally {

                saveButton.disabled =
                    false;
            }
        };


    // ==================================================
    // KEYBOARD HANDLING
    // IMPORTANT:
    // STOP GLOBAL KEYBOARD HANDLER
    // ==================================================

    input.onkeydown =
        function (event) {

            event.stopPropagation();


            if (
                event.key ===
                "Enter"
            ) {

                event.preventDefault();

                saveButton.click();

                return;
            }


            if (
                event.key ===
                "Escape"
            ) {

                event.preventDefault();

                closeRenameProjectPopup?.();

                return;
            }

            // Space is intentionally NOT prevented.
            // Normal typing, including spaces, works.
        };


    // ==================================================
    // FOCUS INPUT
    // ==================================================

    setTimeout(
        () => {

            input.focus();

            input.select();

        },
        0
    );


    console.log(
        "✏️ RENAME POPUP OPENED:",
        {
            projectId,
            currentName
        }
    );
}

// ==================================================
// HOME PROJECT HEADER RENAME
// ==================================================

function initHomeProjectRenameButton() {

    const button =
        document.getElementById(
            "homeProjectRenameButton"
        );

    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        () => {


            console.log("RENAME BUTTON CLICKED");

            console.log(
                "AppState project:",
                AppState?.project
            );

            console.log(
                "Professional Canvas project:",
                window.professionalAssessmentCanvasProject
            );
            const projectId =
                AppState?.project?.project_id ??
                AppState?.project?.projectId ??
                AppState?.project?.id ??
                null;

            console.log("[RENAME DIAGNOSTIC]", {
                appStateProject: AppState?.project,
                professionalCanvasProject:
                    window.professionalAssessmentCanvasProject,
                projectId
            });

            if (!projectId) {

                console.error(
                    "❌ ACTIVE HOME PROJECT ID NOT FOUND"
                );

                return;
            }


            renameProjectFromList(
                projectId
            );
        }
    );
}


if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initHomeProjectRenameButton
    );

}
else {

    initHomeProjectRenameButton();

}


// =====================================================
// UPDATE HOME PROJECT DISPLAY NAME
// =====================================================

function updateHomeProjectDisplayName() {
    const displayName = document.getElementById(
        "homeProjectDisplayName"
    );

    if (!displayName) return;

    const mode = window.AppMode?.current || "home";

    const projectName =
        mode === "business"
            ? (
                AppState?.businessProject?.name ||
                AppState?.project?.name ||
                AppState?.project?.project_name ||
                ""
            )
            : (
                AppState?.homeProject?.name ||
                AppState?.project?.name ||
                AppState?.project?.project_name ||
                ""
            );

    const cleanName = String(projectName).trim();

    displayName.textContent = cleanName;
    displayName.title = cleanName;
    displayName.style.display = cleanName ? "inline-flex" : "none";
}

// =====================================================
// CLOSE RENAME PROJECT POPUP
// =====================================================

function closeRenameProjectPopup() {

    const popup =
        document.getElementById(
            "renameProjectPopup"
        );


    if (!popup) {
        return;
    }


    popup.style.display =
        "none";

    // RESTORE HOME WELLNESS NAVIGATION

    restoreHomeNavigationAfterModal();

    popup.setAttribute(
        "aria-hidden",
        "true"
    );


    pendingRenameProjectId =
        null;


    const input =
        document.getElementById(
            "renameProjectNameInput"
        );


    const saveButton =
        document.getElementById(
            "renameProjectSaveButton"
        );


    if (input) {

        input.disabled =
            false;
    }


    if (saveButton) {

        saveButton.disabled =
            false;

        saveButton.textContent =
            "Save";
    }
}

// ==========================================
// HOME PROPERTY PROFILE VALIDATION
// ==========================================

function getHomePropertyFieldError(field) {

    if (!field) {
        return "";
    }

    const value =
        field.value.trim();

    const id =
        field.id;

    const namePattern =
        /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,49}$/u;

    const propertyNamePattern =
        /^[\p{L}\p{M}0-9][\p{L}\p{M}0-9 .,'&()/_-]{1,99}$/u;

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const phonePattern =
        /^\+?[0-9][0-9 ()-]{6,24}$/;

    // REQUIRED: FIRST / LAST NAME
    if (
        id === "homeProfileFirstName" ||
        id === "homeProfileLastName"
    ) {

        if (!value) {
            return "This field is required.";
        }

        if (!namePattern.test(value)) {
            return "Please enter a valid name.";
        }

        return "";
    }

    // REQUIRED: EMAIL
    if (id === "homeProfileEmail") {

        if (!value) {
            return "Email is required.";
        }

        if (!emailPattern.test(value)) {
            return "Please enter a valid email address.";
        }

        return "";
    }

    // OPTIONAL: PHONE
    if (id === "homeProfilePhone") {

        if (!value) {
            return "";
        }

        if (!phonePattern.test(value)) {
            return "Please enter a valid phone number.";
        }

        return "";
    }

    // REQUIRED: PROPERTY NAME
    if (id === "newProjectNameInput") {

        if (!value) {
            return "Property name is required.";
        }

        if (!propertyNamePattern.test(value)) {
            return "Please enter a valid property name.";
        }

        return "";
    }

    // REQUIRED: PROPERTY TYPE
    if (id === "homePropertyTypeInput") {

        if (!value) {
            return "Property type is required.";
        }

        return "";
    }

    // REQUIRED: COUNTRY
    if (id === "homePropertyCountryInput") {

        if (!value) {
            return "Country is required.";
        }

        if (!namePattern.test(value)) {
            return "Please enter a valid country.";
        }

        return "";
    }

    // REQUIRED: CITY / TOWN
    if (id === "homePropertyCityInput") {

        if (!value) {
            return "City / Town is required.";
        }

        if (!namePattern.test(value)) {
            return "Please enter a valid city or town.";
        }

        return "";
    }

    // OPTIONAL: POSTAL CODE
    if (id === "homePropertyPostalInput") {

        if (!value) {
            return "";
        }

        if (
            !/^[A-Za-z0-9][A-Za-z0-9 .-]{1,19}$/.test(
                value
            )
        ) {
            return "Please enter a valid postal code.";
        }

        return "";
    }

    // OPTIONAL: STREET ADDRESS
    if (id === "homePropertyAddressInput") {

        if (!value) {
            return "";
        }

        if (value.length < 2) {
            return "Please enter a valid street address.";
        }

        return "";
    }

    // OPTIONAL: UNIT
    if (id === "homePropertyUnitInput") {

        if (!value) {
            return "";
        }

        if (value.length > 50) {
            return "Unit information is too long.";
        }

        return "";
    }

    return "";
}
function setHomePropertyFieldValidation(
    field,
    showState = true
) {
    if (!field) {
        return true;
    }

    const error = getHomePropertyFieldError(field);
    const value = field.value.trim();

    field.classList.remove(
        "home-profile-field-valid",
        "home-profile-field-invalid"
    );

    if (!showState) {
        return !error;
    }

    // INVALID FIELD
    if (error) {
        field.classList.add(
            "home-profile-field-invalid"
        );

        field.setAttribute(
            "aria-invalid",
            "true"
        );

        setHomeFieldError(field, error);

        return false;
    }

    // VALID FIELD
    if (value) {
        field.classList.add(
            "home-profile-field-valid"
        );

        field.setAttribute(
            "aria-invalid",
            "false"
        );

        setHomeFieldError(field, "OK");

        return true;
    }

    // EMPTY OPTIONAL FIELD
    setHomeFieldError(field, "");

    field.style.borderColor = "";

    field.removeAttribute("aria-invalid");

    return true;
}

function validateHomePropertyProfile(
    showErrors = true
) {

    const fieldIds = [
        "homeProfileFirstName",
        "homeProfileLastName",
        "homeProfileEmail",
        "homeProfilePhone",

        "newProjectNameInput",
        "homePropertyTypeInput",
        "homePropertyCountryInput",
        "homePropertyCityInput",
        "homePropertyPostalInput",
        "homePropertyAddressInput",
        "homePropertyUnitInput"
    ];

    let valid = true;

    fieldIds.forEach(
        id => {

            const field =
                document.getElementById(id);

            if (!field) {
                return;
            }

            const fieldValid =
                setHomePropertyFieldValidation(
                    field,
                    showErrors
                );

            if (!fieldValid) {
                valid = false;
            }
        }
    );

    return valid;
}
function setHomeFieldError(
    field,
    message
) {
    if (!field) {
        return;
    }

    let error =
        field.parentElement.querySelector(
            ".home-profile-field-error"
        );

    if (!error) {
        error = document.createElement("div");
        error.className = "home-profile-field-error";
        field.parentElement.appendChild(error);
    }

    if (message) {
        error.textContent = message;
        error.style.display = "block";

        if (message === "OK") {
            error.style.color = "#16a34a";
            field.style.borderColor = "#16a34a";
        } else {
            error.style.color = "#dc2626";
            field.style.borderColor = "#dc2626";
        }
    } else {
        error.textContent = "";
        error.style.display = "none";
        field.style.borderColor = "";
    }
}

function openCreateProjectNamePopup(projectType, options = {}) {

    console.log("OPEN CREATE PROJECT POPUP:", projectType);



    if (projectType === "home") {

        const homeCountry =
            document.getElementById(
                "homePropertyCountryInput"
            );

        const homePhoneCode =
            document.getElementById(
                "homeProfilePhoneCountryCode"
            );

        const professionalCountry =
            document.getElementById(
                "professionalProfileCountry"
            );

        const professionalPhoneCode =
            document.getElementById(
                "professionalProfilePhoneCountryCode"
            );


        // ==========================================
        // HOME COUNTRY OPTIONS
        // ==========================================

        if (
            homeCountry &&
            professionalCountry
        ) {

            homeCountry.innerHTML = "";

            Array.from(
                professionalCountry.options
            ).forEach(option => {

                const clonedOption =
                    option.cloneNode(true);

                homeCountry.appendChild(
                    clonedOption
                );
            });
        }


        // ==========================================
        // HOME PHONE COUNTRY CODE
        // ==========================================

        if (
            homePhoneCode &&
            professionalPhoneCode
        ) {

            // Use the existing Professional Profile
            // calling-code system as the source.
            initializeProfessionalPhoneCountryCode?.();


            homePhoneCode.innerHTML = "";

            Array.from(
                professionalPhoneCode.options
            ).forEach(option => {

                homePhoneCode.appendChild(
                    option.cloneNode(true)
                );
            });


            // ==========================================
            // INITIAL COUNTRY → PHONE CODE
            // ==========================================

            const initialCountry =
                homeCountry?.value?.trim() || "";

            if (initialCountry) {

                const matchingInitialOption =
                    Array.from(
                        professionalPhoneCode.options
                    ).find(option =>
                        option.dataset.country ===
                        initialCountry
                    );

                if (matchingInitialOption) {

                    homePhoneCode.value =
                        matchingInitialOption.value;
                }
            }
        }


        // ==========================================
        // COUNTRY → PHONE CODE
        // ==========================================

        if (
            homeCountry &&
            homePhoneCode &&
            professionalPhoneCode
        ) {

            homeCountry.addEventListener(
                "change",
                function () {

                    const selectedCountry =
                        homeCountry.value.trim();

                    const matchingOption =
                        Array.from(
                            professionalPhoneCode.options
                        ).find(option =>
                            option.dataset.country ===
                            selectedCountry
                        );

                    if (matchingOption) {

                        homePhoneCode.value =
                            matchingOption.value;

                    } else {

                        homePhoneCode.value = "";
                    }
                }
            );
        }
    }

    // ==========================================
    // PROFILE PREFILL
    // ==========================================

    console.log(
        "PROJECT PROFILE PREFILL DEBUG:",
        {
            projectType,
            isHome: projectType === "home",
            professionalLoader:
                typeof loadProfessionalProfile,
            currentUserLoader:
                typeof loadCurrentUser
        }
    );

    console.log("CREATE PROJECT PROFILE BLOCK REACHED");

    const profilePromise =
        projectType === "home"
            ? loadCurrentUser()
            : loadProfessionalProfile();

    profilePromise
        .then(profile => {

            if (!profile) {
                return;
            }

            const firstNameInput =
                document.getElementById(
                    "homeProfileFirstName"
                );

            const lastNameInput =
                document.getElementById(
                    "homeProfileLastName"
                );

            const emailInput =
                document.getElementById(
                    "homeProfileEmail"
                );

            const phoneInput =
                document.getElementById(
                    "homeProfilePhone"
                );

            if (firstNameInput) {
                firstNameInput.value =
                    profile.first_name || "";
            }

            if (lastNameInput) {
                lastNameInput.value =
                    profile.last_name || "";
            }

            if (emailInput) {
                emailInput.value =
                    projectType === "home"
                        ? profile.email || ""
                        : profile.professional_email || "";
            }

            if (phoneInput) {
                phoneInput.value =
                    projectType === "home"
                        ? profile.phone || ""
                        : profile.professional_phone || "";
            }
        })
        .catch(error => {
            console.error(
                "Profile prefill failed:",
                error
            );
        });




    const popup =
        document.getElementById(
            "createProjectNamePopup"
        );

    if (
        popup &&
        popup.parentElement !== document.body
    ) {
        document.body.appendChild(popup);
    }

    const title =
        document.getElementById(
            "createProjectNameTitle"
        );

    const input =
        document.getElementById(
            "newProjectNameInput"
        );

    const button =
        document.getElementById(
            "createProjectNameConfirmButton"
        );

    if (!popup || !input || !button) {
        console.error(
            "❌ CREATE PROJECT NAME POPUP ELEMENTS NOT FOUND"
        );
        return;
    }

    const isHome =
        projectType === "home";

    const isEditMode =
        options.mode === "edit";

    const isPhrProjectCreation =
        options.creationContext === "phr_new_project" ||
        options.creationContext === "phr_duplicate_project";

    // PREFILL EXISTING PROPERTY DATA IN EDIT MODE
    if (isEditMode) {
        const property = window.AppState?.property || {};

        document.getElementById("newProjectNameInput").value =
            property.name || "";

        document.getElementById("homePropertyTypeInput").value =
            property.propertyType || "";

        document.getElementById("homePropertyCountryInput").value =
            property.country || "";

        document.getElementById("homePropertyCityInput").value =
            property.city || "";

        document.getElementById("homePropertyPostalInput").value =
            property.postalCode || "";

        document.getElementById("homePropertyAddressInput").value =
            property.address || "";

        document.getElementById("homePropertyHouseNumberInput").value =
            property.houseNumber || "";

        document.getElementById("homePropertyUnitInput").value =
            property.unit || "";
    }

    if (isEditMode) {
        console.log("[PHR EDIT] Current Property:", window.AppState?.property);
    }

    // ==========================================
    // POPUP MODE — PROPERTY / HOME PROJECT
    // ==========================================

    const personalSection = document.getElementById(
        "homePersonalProfileSection"
    );

    if (personalSection) {
        personalSection.hidden =
            isEditMode || isPhrProjectCreation;
    }

    const propertyDetailsFields = document.getElementById(
        "homePropertyDetailsFields"
    );

    if (propertyDetailsFields) {
        propertyDetailsFields.hidden =
            isPhrProjectCreation;
    }

    // SECTION TITLES
    const propertySectionTitle = document.getElementById(
        "homePropertySectionTitle"
    );

    const propertySectionSubtitle = document.getElementById(
        "homePropertySectionSubtitle"
    );

    const projectNameLabel = document.getElementById(
        "newProjectNameLabel"
    );

    const projectNameHint = document.getElementById(
        "newProjectNameHint"
    );

    if (isPhrProjectCreation) {

        if (propertySectionTitle) {
            propertySectionTitle.textContent = "NEW HOME PROJECT";
        }

        if (propertySectionSubtitle) {
            propertySectionSubtitle.textContent =
                "Create a separate project within your existing Property.";
        }

        if (projectNameLabel) {
            projectNameLabel.textContent = "Project name";
        }

        if (projectNameHint) {
            projectNameHint.textContent =
                "Choose a name to distinguish this project from your other projects.";
        }

    } else {

        if (propertySectionTitle) {
            propertySectionTitle.textContent = "YOUR PROPERTY";
        }

        if (propertySectionSubtitle) {
            propertySectionSubtitle.textContent =
                "Tell us about the property you want to assess.";
        }

        if (projectNameLabel) {
            projectNameLabel.textContent = "Property name";
        }

        if (projectNameHint) {
            projectNameHint.textContent =
                "Choose a name you will recognize later.";
        }
    }

    // POPUP TITLE
    title.textContent = isEditMode
        ? "Edit Property Profile"
        : isPhrProjectCreation
            ? "Create a New Home Project"
            : isHome
                ? "Set Up Your Property Profile"
                : "Create New Business Project";

    // CONFIRM BUTTON
    if (isHome) {
        button.textContent = isEditMode
            ? "Save Changes"
            : isPhrProjectCreation
                ? "Create Project"
                : "Create My Property";
    }



    input.value = isEditMode
        ? (window.AppState?.property?.name || "")
        : "";


    popup.style.display = "flex";

    if (isHome && !isPhrProjectCreation) {
        const homeFieldIds = [
            "newProjectNameInput",
            "homePropertyTypeInput",
            "homePropertyCountryInput",
            "homePropertyCityInput",
            "homePropertyPostalInput",
            "homePropertyAddressInput",
            "homePropertyHouseNumberInput",
            "homePropertyUnitInput"
        ];

        homeFieldIds.forEach(id => {
            const field = document.getElementById(id);

            if (!field || field.dataset.validationBound) {
                return;
            }

            const validateField = () => {

                if (field.id === "homePropertyCityInput" && isEditMode) {

                    const error = getHomePropertyFieldError(field);

                    if (error) {
                        setHomeFieldError(field, error);
                        field.style.borderColor = "#dc2626";
                    } else {
                        setHomeFieldError(field, "");
                    }

                    return;
                }

                setHomePropertyFieldValidation(field, true);
            };

            field.addEventListener("input", validateField);
            field.addEventListener("change", validateField);

            field.dataset.validationBound = "true";
        });
    }

    popup.setAttribute(
        "aria-hidden",
        "false"
    );


    // ==========================================
    // HOME PHONE — NUMBERS ONLY
    // ==========================================

    if (projectType === "home" && !isEditMode) {

        const phoneField =
            document.getElementById(
                "homeProfilePhone"
            );

        if (
            phoneField &&
            !phoneField.dataset.numericOnlyBound
        ) {

            phoneField.addEventListener(
                "input",
                function () {

                    this.value =
                        this.value.replace(
                            /\D/g,
                            ""
                        );
                }
            );

            phoneField.dataset.numericOnlyBound =
                "true";
        }
    }


    button.onclick =
        async function (event) {

            event.preventDefault();
            event.stopPropagation();

            const name =
                input.value.trim();

            if (
                projectType !== "home" &&
                !name
            ) {

                input.focus();

                return;
            }
            if (projectType === "home") {

                const requiredHomeFields = isEditMode
                    ? [
                        // EDIT EXISTING PROPERTY
                        {
                            id: "newProjectNameInput",
                            message: "Please enter a property name."
                        },
                        {
                            id: "homePropertyTypeInput",
                            message: "Please select a property type."
                        },
                        {
                            id: "homePropertyCountryInput",
                            message: "Please select a country."
                        },
                        {
                            id: "homePropertyCityInput",
                            message: "Please enter a city or town."
                        }
                    ]

                    : isPhrProjectCreation
                        ? [
                            // PHR — NEW HOME PROJECT
                            {
                                id: "newProjectNameInput",
                                message: "Please enter a project name."
                            }
                        ]

                        : [
                            // NORMAL HOME PROPERTY CREATION
                            {
                                id: "homeProfileFirstName",
                                message: "Please enter your first name."
                            },
                            {
                                id: "homeProfileLastName",
                                message: "Please enter your last name."
                            },
                            {
                                id: "homeProfileEmail",
                                message: "Please enter a valid email address."
                            },
                            {
                                id: "newProjectNameInput",
                                message: "Please enter a property name."
                            },
                            {
                                id: "homePropertyTypeInput",
                                message: "Please select a property type."
                            },
                            {
                                id: "homePropertyCountryInput",
                                message: "Please select a country."
                            },
                            {
                                id: "homePropertyCityInput",
                                message: "Please enter a city or town."
                            }
                        ];

                let firstInvalid = null;

                requiredHomeFields.forEach(item => {

                    const field =
                        document.getElementById(item.id);

                    if (!field) {
                        return;
                    }

                    const value =
                        field.value?.trim() || "";

                    let invalid =
                        !value;

                    if (
                        !invalid &&
                        item.id === "homeProfileEmail"
                    ) {
                        invalid =
                            !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
                    }

                    let error =
                        field.parentElement.querySelector(
                            ".home-field-error"
                        );

                    if (!error) {

                        error =
                            document.createElement("div");

                        error.className = "home-field-error";
                        error.style.fontSize = "12px";
                        error.style.marginTop = "4px";
                        error.style.color = "#dc2626";

                        field.parentElement.appendChild(error);
                    }

                    if (invalid) {

                        error.textContent = item.message;
                        error.style.display = "block";
                        field.style.borderColor = "#dc2626";

                        if (!firstInvalid) {
                            firstInvalid = field;
                        }

                    } else {

                        error.style.display = "none";
                        field.style.borderColor = "#16a34a";
                    }
                });


                // OPTIONAL PHONE
                // Skip phone validation for PHR project creation.

                if (!isPhrProjectCreation) {

                    const phoneField =
                        document.getElementById("homeProfilePhone");

                    if (phoneField) {

                        const phoneValue =
                            phoneField.value.trim();

                        let phoneError =
                            phoneField.parentElement.querySelector(
                                ".home-field-error"
                            );

                        if (!phoneError) {

                            phoneError =
                                document.createElement("div");

                            phoneError.className = "home-field-error";
                            phoneError.style.fontSize = "12px";
                            phoneError.style.marginTop = "4px";
                            phoneError.style.color = "#dc2626";

                            phoneField.parentElement.appendChild(phoneError);
                        }

                        if (
                            phoneValue &&
                            !/^\d+$/.test(phoneValue)
                        ) {

                            phoneError.textContent =
                                "Please enter numbers only.";

                            phoneError.style.display = "block";
                            phoneField.style.borderColor = "#dc2626";

                            if (!firstInvalid) {
                                firstInvalid = phoneField;
                            }

                        } else if (phoneValue) {

                            phoneError.style.display = "none";
                            phoneField.style.borderColor = "#16a34a";

                        } else {

                            phoneError.style.display = "none";
                            phoneField.style.borderColor = "";
                        }
                    }
                }


                if (firstInvalid) {

                    firstInvalid.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                    firstInvalid.focus();

                    return;
                }
            }



            // ==========================================
            // VERIFY PROPERTY CITY BEFORE SAVING
            // EDIT MODE ONLY
            // ==========================================

            if (isEditMode) {

                const countryField =
                    document.getElementById("homePropertyCountryInput");

                const cityField =
                    document.getElementById("homePropertyCityInput");

                const country =
                    countryField?.selectedOptions?.[0]?.textContent.trim() || "";

                const countryCode =
                    typeof getCountryCode === "function"
                        ? getCountryCode(country)
                        : "";

                const city =
                    cityField?.value.trim() || "";

                let cityError =
                    cityField.parentElement.querySelector(
                        ".home-profile-field-error"
                    );

                if (!cityError) {
                    cityError = document.createElement("div");
                    cityError.className = "home-profile-field-error";
                    cityField.parentElement.appendChild(cityError);
                }

                // Clear previous geographic validation state.
                const clearCityState = () => {
                    cityError.textContent = "";
                    cityError.style.display = "none";

                    cityField.classList.remove(
                        "home-profile-field-valid",
                        "home-profile-field-invalid"
                    );

                    cityField.style.borderColor = "";
                    cityField.setAttribute("aria-invalid", "false");
                };

                // Apply geographic validation error.
                const showCityError = (message) => {
                    cityError.textContent = message;
                    cityError.style.display = "block";
                    cityError.style.color = "#dc2626";
                    cityError.style.fontSize = "12px";
                    cityError.style.marginTop = "4px";

                    cityField.classList.remove(
                        "home-profile-field-valid"
                    );

                    cityField.classList.add(
                        "home-profile-field-invalid"
                    );

                    cityField.style.borderColor = "#dc2626";
                    cityField.setAttribute("aria-invalid", "true");

                    cityField.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                    cityField.focus();
                };

                // Clear stale status before server verification.
                clearCityState();

                if (!countryCode) {
                    showCityError(
                        "Unable to identify the selected country."
                    );
                    return;
                }

                try {

                    const response = await fetch(
                        `${API}/professional-requests/validate-city?country=${encodeURIComponent(country)}&country_code=${encodeURIComponent(countryCode)}&city=${encodeURIComponent(city)}`,
                        {
                            method: "GET",
                            headers: getAuthHeaders(),
                            cache: "no-store"
                        }
                    );

                    const data = await response.json().catch(() => ({}));

                    if (!response.ok || data.status !== "verified") {

                        showCityError(
                            data.message ||
                            data.detail ||
                            "City could not be verified. Please check the city and country."
                        );

                        return;
                    }

                    // Geographic verification successful.
                    cityError.textContent = "";
                    cityError.style.display = "none";

                    cityField.classList.remove(
                        "home-profile-field-invalid"
                    );

                    cityField.classList.add(
                        "home-profile-field-valid"
                    );

                    cityField.style.borderColor = "#16a34a";
                    cityField.setAttribute("aria-invalid", "false");

                    cityError.textContent = "OK";
                    cityError.style.display = "block";
                    cityError.style.color = "#16a34a";

                } catch (error) {

                    console.error(
                        "[PROPERTY CITY VALIDATION] Failed:",
                        error
                    );

                    showCityError(
                        "City verification service is temporarily unavailable. Please try again."
                    );

                    return;
                }
            }


            // ==================================================
            // 🔥 HOME PROPERTY PROFILE
            // ==================================================

            const propertyProfile =
                projectType === "home"
                    ? {

                        propertyType:
                            document.getElementById(
                                "homePropertyTypeInput"
                            )?.value?.trim() || "",

                        country:
                            document.getElementById(
                                "homePropertyCountryInput"
                            )?.value?.trim() || "",

                        city:
                            document.getElementById(
                                "homePropertyCityInput"
                            )?.value?.trim() || "",

                        postalCode:
                            document.getElementById(
                                "homePropertyPostalInput"
                            )?.value?.trim() || "",

                        address:
                            document.getElementById(
                                "homePropertyAddressInput"
                            )?.value?.trim() || "",

                        houseNumber:
                            document.getElementById(
                                "homePropertyHouseNumberInput"
                            )?.value?.trim() || "",

                        unit:
                            document.getElementById(
                                "homePropertyUnitInput"
                            )?.value?.trim() || ""

                    }
                    : null;

            // ==================================================
            // EDIT EXISTING PROPERTY
            // ==================================================

            if (isEditMode) {

                const propertyUid = window.AppState?.property?.id;

                if (!propertyUid) {
                    alert("Property ID is missing. Changes cannot be saved.");
                    return;
                }

                try {

                    const result = await window.updatePropertyProfile(
                        propertyUid,
                        {
                            projectId: window.AppState?.project?.project_id,
                            name,
                            ...propertyProfile
                        }
                    );

                    // Update the existing Property in frontend state.
                    window.AppState.property = {
                        ...window.AppState.property,
                        ...result.property
                    };

                    // Refresh Property location in the Professional Assessment wizard.
                    window.refreshProfessionalAssessmentPropertyLocation?.();

                    // Refresh the CURRENT PROPERTY card with updated Property data.
                    updateHomeCurrentPropertyCard(
                        window.AppState.property
                    );

                    // SYNC ACTIVE HOME PROJECT NAME WITH UPDATED PROPERTY
                    const updatedPropertyName = result.property.name;

                    if (window.AppState.project) {
                        window.AppState.project.name = updatedPropertyName;
                    }

                    if (window.AppState.homeProject) {
                        window.AppState.homeProject.name = updatedPropertyName;
                    }

                    window.updateHomeProjectDisplayName?.();
                    window.updateProjectHeader?.();

                    console.log(
                        "[PHR EDIT] Property updated successfully:",
                        result.property
                    );

                    closeCreateProjectNamePopup();

                    // Refresh the Property Health Record.
                    if (typeof populatePropertyHealthDashboard === "function") {
                        populatePropertyHealthDashboard();
                    }

                    const dashboardTitle = document.getElementById(
                        "propertyHealthDashboardViewTitle"
                    );

                    if (dashboardTitle) {
                        dashboardTitle.textContent = result.property.name;
                    }

                    return;

                } catch (error) {

                    console.error(
                        "[PHR EDIT] Property update failed:",
                        error
                    );

                    alert(
                        error.message || "Unable to save Property changes."
                    );

                    return;
                }
            }

            // ==================================================
            // USER PROFILE
            // ==================================================

            if (
                projectType === "home" &&
                !isPhrProjectCreation
            ) {

                console.error("🔥 PROFILE SAVE — BEFORE FETCH");

                const userProfileResponse =
                    await fetch(
                        `${API}/me/profile`,
                        {
                            method: "POST",

                            headers:
                                getAuthHeaders(),

                            body:
                                JSON.stringify({
                                    first_name:
                                        document
                                            .getElementById(
                                                "homeProfileFirstName"
                                            )
                                            ?.value
                                            ?.trim() || "",

                                    last_name:
                                        document
                                            .getElementById(
                                                "homeProfileLastName"
                                            )
                                            ?.value
                                            ?.trim() || "",

                                    phone:
                                        document
                                            .getElementById(
                                                "homeProfilePhone"
                                            )
                                            ?.value
                                            ?.trim() || ""
                                })
                        }
                    );

                console.error("🔥 PROFILE SAVE — AFTER FETCH", {
                    status: userProfileResponse.status,
                    ok: userProfileResponse.ok
                });

                if (!userProfileResponse.ok) {

                    console.error(
                        "❌ HOME USER PROFILE SAVE FAILED",
                        userProfileResponse.status
                    );

                    return;
                }
            }


            // ==================================================
            // CREATE PROJECT
            // ==================================================

            console.error("🔥 STEP 3 — CALLING createProject");



            closeCreateProjectNamePopup();

            createProject({
                type:
                    projectType,

                name,

                confirmed:
                    true,

                propertyProfile,

                creationContext:
                    options.creationContext
            });
        };

    input.onkeydown =
        function (event) {

            /*
             * Prevent global keyboard handlers
             * from interfering with project name input.
             */

            event.stopPropagation();


            if (
                event.key ===
                "Enter"
            ) {

                event.preventDefault();

                button.click();

                return;
            }


            if (
                event.key ===
                "Escape"
            ) {

                event.preventDefault();

                closeCreateProjectNamePopup();

                return;
            }


            /*
             * All other keys, including SPACE,
             * use normal input behavior.
             */
        };

    setTimeout(() => {
        input.focus();
    }, 50);
}

async function changeAccountPassword() {
    const currentPassword =
        document.getElementById("accountSecurityCurrentPassword");

    const newPassword =
        document.getElementById("accountSecurityNewPassword");

    const confirmPassword =
        document.getElementById("accountSecurityConfirmPassword");

    const message =
        document.getElementById("accountSecurityMessage");

    if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword ||
        !message
    ) {
        return;
    }

    const currentValue = currentPassword.value;
    const newValue = newPassword.value;
    const confirmValue = confirmPassword.value;

    message.style.display = "none";
    message.textContent = "";
    message.style.color = "";

    if (!currentValue) {
        message.textContent = "Current password is required.";
        message.style.color = "#dc2626";
        message.style.display = "block";
        currentPassword.focus();
        return;
    }

    if (!newValue) {
        message.textContent = "New password is required.";
        message.style.color = "#dc2626";
        message.style.display = "block";
        newPassword.focus();
        return;
    }

    if (newValue.length < 8) {
        message.textContent =
            "Password must contain at least 8 characters.";
        message.style.color = "#dc2626";
        message.style.display = "block";
        newPassword.focus();
        return;
    }

    if (!confirmValue) {
        message.textContent =
            "Please confirm your new password.";
        message.style.color = "#dc2626";
        message.style.display = "block";
        confirmPassword.focus();
        return;
    }

    if (newValue !== confirmValue) {
        message.textContent = "Passwords do not match.";
        message.style.color = "#dc2626";
        message.style.display = "block";
        confirmPassword.focus();
        return;
    }

    if (newValue === currentValue) {
        message.textContent =
            "New password must be different from your current password.";
        message.style.color = "#dc2626";
        message.style.display = "block";
        newPassword.focus();
        return;
    }

    try {
        const response = await fetch(
            `${API}/me/change-password`,
            {
                method: "POST",
                headers: {
                    ...getAuthHeaders(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    current_password: currentValue,
                    new_password: newValue,
                    confirm_password: confirmValue
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to change password."
            );
        }

        message.textContent =
            "Password changed successfully.";
        message.style.color = "#16a34a";
        message.style.display = "block";

        currentPassword.value = "";
        newPassword.value = "";
        confirmPassword.value = "";

    } catch (error) {
        console.error(
            "CHANGE PASSWORD FAILED",
            error
        );

        message.textContent =
            error.message ||
            "Unable to change password.";
        message.style.color = "#dc2626";
        message.style.display = "block";
    }
}

window.changeAccountPassword = changeAccountPassword;

function toggleAccountPasswordVisibility(
    fieldId,
    button
) {
    const field = document.getElementById(fieldId);

    if (!field) {
        return;
    }

    const isPassword =
        field.type === "password";

    field.type =
        isPassword
            ? "text"
            : "password";

    button.setAttribute(
        "aria-label",
        isPassword
            ? "Hide password"
            : "Show password"
    );

    button.textContent =
        isPassword
            ? "🙈"
            : "👁";
}

window.toggleAccountPasswordVisibility =
    toggleAccountPasswordVisibility;

function closeCreateProjectNamePopup() {

    const popup =
        document.getElementById(
            "createProjectNamePopup"
        );

    if (!popup) {
        return;
    }

    popup.style.display = "none";

    document.body.classList.remove("delete-project-modal-open");

    popup.setAttribute(
        "aria-hidden",
        "true"
    );
}


// ==================================================
// DELETE PROJECT CONFIRMATION
// ==================================================

let pendingDeleteProjectId = null;


function openDeleteProjectConfirm(
    projectId
) {

    // ==================================================
    // VALIDATE
    // ==================================================

    if (
        !projectId
    ) {

        console.error(
            "❌ INVALID DELETE PROJECT ID",
            {
                projectId
            }
        );

        return;
    }

    // ==================================================
    // CLOSE PROJECT ACTIONS DROPDOWN
    // ==================================================

    const projectDropdown = document.getElementById(
        "projectManagementDropdown"
    );

    const projectToggle = document.getElementById(
        "projectManagementToggle"
    );

    if (projectDropdown) {
        projectDropdown.style.display = "none";
    }

    if (projectToggle) {
        projectToggle.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    // Close any open Home Project three-dot menus.
    document.querySelectorAll(".home-project-menu").forEach(menu => {
        menu.hidden = true;
    });

    // HOME WELLNESS — HIDE NAVIGATION

    hideHomeNavigationForModal();

    // ==================================================
    // ELEMENTS
    // ==================================================

    const popup =
        document.getElementById(
            "deleteProjectConfirmPopup"
        );


    const title =
        document.getElementById(
            "deleteProjectConfirmTitle"
        );


    const confirmButton =
        document.getElementById(
            "deleteProjectConfirmButton"
        );


    const cancelButton =
        popup?.querySelector(
            ".delete-project-cancel-btn"
        );


    const closeButton =
        popup?.querySelector(
            ".delete-project-confirm-close"
        );


    const backdrop =
        popup?.querySelector(
            ".delete-project-confirm-backdrop"
        );


    if (
        !popup ||
        !title ||
        !confirmButton ||
        !cancelButton ||
        !closeButton
    ) {

        console.error(
            "❌ DELETE CONFIRM POPUP ELEMENTS NOT FOUND"
        );

        return;
    }


    // ==================================================
    // STORE PROJECT ID
    // ==================================================

    pendingDeleteProjectId =
        projectId;


    // ==================================================
    // RESET BUTTON STATE
    // ==================================================

    confirmButton.disabled =
        false;

    confirmButton.textContent =
        "Delete Project";


    // ==================================================
    // TITLE
    // ==================================================

    title.textContent =
        `Delete Project #${projectId}?`;


    // ==================================================
    // RESTORE NORMAL CONFIRMATION STATE
    // ==================================================

    const subtitle = popup.querySelector(
        ".delete-project-confirm-subtitle"
    );

    const warning = popup.querySelector(
        ".delete-project-confirm-warning"
    );

    if (subtitle) {
        subtitle.textContent =
            "This action will permanently delete this project and all associated data.";
    }

    if (warning) {
        warning.style.display = "";
    }

    confirmButton.style.display = "";
    confirmButton.disabled = false;
    confirmButton.textContent = "Delete Project";

    cancelButton.textContent = "Cancel";


    // ==================================================
    // REMOVE OLD KEYBOARD HANDLER
    // ==================================================

    if (
        popup._deleteProjectKeyHandler
    ) {

        document.removeEventListener(
            "keydown",
            popup._deleteProjectKeyHandler
        );

        popup._deleteProjectKeyHandler =
            null;
    }


    // ==================================================
    // DELETE BUTTON
    // ==================================================

    confirmButton.onclick =
        async function (
            event
        ) {

            event.preventDefault();

            event.stopPropagation();


            const id =
                pendingDeleteProjectId;


            if (
                !id ||
                confirmButton.disabled
            ) {

                return;
            }


            // ----------------------------------------------
            // SHOW LOADING ONLY AFTER CLICK
            // ----------------------------------------------

            confirmButton.disabled =
                true;

            confirmButton.textContent =
                "Deleting...";


            // ----------------------------------------------
            // PERFORM DELETE
            // ----------------------------------------------

            const success =
                await performProjectDelete(
                    id
                );


            // ----------------------------------------------
            // SUCCESS
            // ----------------------------------------------

            if (
                success
            ) {

                closeDeleteProjectConfirm();

                return;
            }


            // ----------------------------------------------
            // FAILED
            // ----------------------------------------------

            confirmButton.disabled =
                false;

            confirmButton.textContent =
                "Delete Project";
        };


    // ==================================================
    // CANCEL
    // ==================================================

    cancelButton.onclick =
        function (
            event
        ) {

            event.preventDefault();

            event.stopPropagation();


            if (
                confirmButton.disabled
            ) {

                return;
            }


            closeDeleteProjectConfirm();
        };


    // ==================================================
    // CLOSE X
    // ==================================================

    closeButton.onclick =
        function (
            event
        ) {

            event.preventDefault();

            event.stopPropagation();


            if (
                confirmButton.disabled
            ) {

                return;
            }


            closeDeleteProjectConfirm();
        };


    // ==================================================
    // BACKDROP
    // ==================================================

    if (
        backdrop
    ) {

        backdrop.onclick =
            function (
                event
            ) {

                event.preventDefault();

                event.stopPropagation();


                if (
                    confirmButton.disabled
                ) {

                    return;
                }


                closeDeleteProjectConfirm();
            };
    }


    // ==================================================
    // KEYBOARD
    // ==================================================

    const keyHandler =
        function (
            event
        ) {

            if (
                popup.style.display ===
                "none"
            ) {

                return;
            }


            // ----------------------------------------------
            // ESC
            // ----------------------------------------------

            if (
                event.key ===
                "Escape"
            ) {

                event.preventDefault();

                event.stopPropagation();


                if (
                    confirmButton.disabled
                ) {

                    return;
                }


                closeDeleteProjectConfirm();

                return;
            }


            // ----------------------------------------------
            // ENTER
            // ----------------------------------------------

            if (
                event.key ===
                "Enter"
            ) {

                event.preventDefault();

                event.stopPropagation();


                if (
                    !confirmButton.disabled
                ) {

                    confirmButton.click();
                }
            }
        };


    popup._deleteProjectKeyHandler =
        keyHandler;


    document.addEventListener(
        "keydown",
        keyHandler
    );


    // ==================================================
    // SHOW
    // ==================================================

    document.body.classList.add("delete-project-modal-open");

    popup.style.display =
        "flex";


    popup.setAttribute(
        "aria-hidden",
        "false"
    );


    // ==================================================
    // FOCUS
    // ==================================================

    setTimeout(
        () => {

            if (
                popup.style.display !==
                "none"
            ) {

                confirmButton.focus();
            }

        },
        50
    );


    console.log(
        "🗑 DELETE CONFIRMATION OPEN",
        {
            projectId
        }
    );
}

window.openDeleteProjectConfirm = openDeleteProjectConfirm;


// ==================================================
// DELETE BLOCKED — PROFESSIONAL ASSESSMENT
// ==================================================

function showDeleteProjectBlocked(message) {

    const popup = document.getElementById(
        "deleteProjectConfirmPopup"
    );

    if (!popup) return;

    // ==================================================
    // CLOSE PROJECT ACTIONS DROPDOWN
    // ==================================================

    const projectDropdown = document.getElementById(
        "projectManagementDropdown"
    );

    const projectToggle = document.getElementById(
        "projectManagementToggle"
    );

    if (projectDropdown) {
        projectDropdown.style.display = "none";
    }

    if (projectToggle) {
        projectToggle.setAttribute(
            "aria-expanded",
            "false"
        );
    }

    // Close any open Home Project three-dot menus as well.
    document.querySelectorAll(".home-project-menu").forEach(menu => {
        menu.hidden = true;
    });

    const title = document.getElementById(
        "deleteProjectConfirmTitle"
    );

    const subtitle = popup.querySelector(
        ".delete-project-confirm-subtitle"
    );

    const warning = popup.querySelector(
        ".delete-project-confirm-warning"
    );

    const confirmButton = document.getElementById(
        "deleteProjectConfirmButton"
    );

    const cancelButton = popup.querySelector(
        ".delete-project-cancel-btn"
    );

    if (title) {
        title.textContent = "Project cannot be deleted";
    }

    if (subtitle) {
        subtitle.textContent = message;
    }

    if (warning) {
        warning.style.display = "none";
    }

    if (confirmButton) {
        confirmButton.style.display = "none";
        confirmButton.disabled = false;
    }

    if (cancelButton) {
        cancelButton.textContent = "Close";
    }

    console.warn(
        "PROJECT DELETE BLOCKED",
        message
    );
}


// ==================================================
// DELETE LOCK
// ==================================================

let projectDeleteInProgress = false;


// ==================================================
// ACTUAL PROJECT DELETE
// ==================================================

async function performProjectDelete(
    projectId
) {

    // ==================================================
    // PREVENT DOUBLE DELETE
    // ==================================================

    if (
        projectDeleteInProgress
    ) {

        console.warn(
            "⚠️ DELETE ALREADY IN PROGRESS",
            {
                projectId
            }
        );

        return false;
    }


    projectDeleteInProgress =
        true;


    console.log(
        "================================="
    );

    console.log(
        "🗑 DELETE PROJECT START",
        {
            projectId
        }
    );


    try {

        // ==================================================
        // DELETE REQUEST
        // ==================================================

        const deleteUrl =
            `${API}/project/${projectId}`;


        console.log(
            "🔥 DELETE PROJECT REQUEST",
            {
                projectId,
                deleteUrl
            }
        );


        const token =
            localStorage.getItem(
                "token"
            );


        const res =
            await fetch(
                deleteUrl,
                {
                    method:
                        "DELETE",

                    headers: {

                        Authorization:
                            `Bearer ${token}`

                    }
                }
            );


        // ==================================================
        // RESPONSE
        // ==================================================

        const responseText =
            await res.text();


        console.log(
            "🔥 DELETE PROJECT RESPONSE",
            {
                projectId,

                status:
                    res.status,

                statusText:
                    res.statusText,

                ok:
                    res.ok,

                response:
                    responseText
            }
        );


        // ==================================================
        // FAILED
        // ==================================================

        if (
            !res.ok
        ) {

            console.error(
                "❌ DELETE PROJECT FAILED",
                {
                    projectId,

                    status:
                        res.status,

                    statusText:
                        res.statusText,

                    response:
                        responseText
                }
            );


            // ==================================================
            // SHOW USER-FRIENDLY BLOCKED MESSAGE
            // ==================================================

            if (res.status === 409) {

                let errorMessage =
                    "This Home Project cannot be deleted because it is linked to a Professional Assessment. The assessment history must be preserved.";

                try {

                    const errorData =
                        JSON.parse(responseText);

                    if (errorData.detail) {
                        errorMessage = errorData.detail;
                    }

                } catch (error) {

                    console.warn(
                        "Could not parse DELETE error response",
                        error
                    );
                }

                showDeleteProjectBlocked(
                    errorMessage
                );
            }



            return false;
        }


        // ==================================================
        // SUCCESS
        // ==================================================

        console.log(
            "✅ PROJECT DELETED",
            {
                projectId
            }
        );


        // ==================================================
        // REMOVE FROM CURRENT LIST IMMEDIATELY
        // ==================================================

        const projectItem =
            document.querySelector(
                `.open-project-item[data-project-id="${projectId}"]`
            );


        if (
            projectItem
        ) {

            projectItem.remove();


            console.log(
                "🔥 PROJECT REMOVED FROM UI LIST",
                {
                    projectId
                }
            );
        }


        // ==================================================
        // CHECK ACTIVE PROJECT
        // ==================================================

        const activeProjectId =
            AppState.project
                ?.project_id ??
            AppState.project
                ?.projectId ??
            AppState.project
                ?.id ??
            null;


        if (
            String(
                activeProjectId
            ) ===
            String(
                projectId
            )
        ) {

            console.log(
                "🔥 DELETED ACTIVE PROJECT"
            );


            AppState.project =
                null;


            AppState.homeProject =
                null;


            AppState.businessProject =
                null;


            window.project =
                null;


            window.planImage =
                null;


            if (
                typeof planImage !==
                "undefined"
            ) {

                planImage =
                    null;
            }


            currentProjectId =
                null;


            localStorage.removeItem(
                "project_id"
            );


            // ------------------------------------------------
            // REMOVE CURRENT USER'S HOME PROJECT ID
            // ------------------------------------------------

            const token =
                localStorage.getItem("token");

            let userId = null;

            try {
                userId =
                    token
                        ? JSON.parse(
                            atob(
                                token.split(".")[1]
                            )
                        ).sub
                        : null;
            } catch (e) {
                console.warn(
                    "⚠️ Could not resolve user ID while clearing Home project"
                );
            }

            if (userId) {

                localStorage.removeItem(
                    `home_project_id_${userId}`
                );

                localStorage.removeItem(
                    `home_workspace_active_${userId}`
                );
            }


            localStorage.removeItem(
                "business_project_id"
            );


            updateWorkspaceUI?.();

            updateProjectHeader?.();

            updateWorkflowUI?.();

            updateHomeWorkflow?.();

            updateHomeLocks?.();

            updateHomeEmptyPlanState?.();

            requestRender?.();
        }




        console.log(
            "🗑 DELETE PROJECT COMPLETE",
            {
                projectId
            }
        );


        console.log(
            "================================="
        );


        return true;

    }
    catch (
    err
    ) {

        console.error(
            "🔥 DELETE PROJECT ERROR",
            {
                projectId,
                error:
                    err
            }
        );


        return false;

    }
    finally {

        projectDeleteInProgress =
            false;
    }
}

// =================================
// PROJECT MANAGEMENT DROPDOWN
// =================================

function initProjectManagementDropdown() {

    const toggle = document.getElementById(
        "projectManagementToggle"
    );

    const dropdown = document.getElementById(
        "projectManagementDropdown"
    );

    if (!toggle || !dropdown) return;

    if (toggle.dataset.handlerAttached === "true") return;

    toggle.dataset.handlerAttached = "true";

    function closeDropdown() {
        dropdown.style.display = "none";
        toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();

        // Close Floor Plan dropdown
        const floorPlanDropdown = document.getElementById(
            "homeFloorPlanDropdown"
        );

        const floorPlanToggle = document.getElementById(
            "homeFloorPlanMenuToggle"
        );

        if (floorPlanDropdown) {
            floorPlanDropdown.style.display = "none";
        }

        floorPlanToggle?.setAttribute("aria-expanded", "false");

        const isOpen = dropdown.style.display === "block";

        dropdown.style.display = isOpen ? "none" : "block";

        toggle.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );
    });

    document.addEventListener("click", event => {
        if (
            !dropdown.contains(event.target) &&
            !toggle.contains(event.target)
        ) {
            closeDropdown();
        }
    });

    dropdown.addEventListener("click", event => {
        const button = event.target.closest("button");

        if (button) {
            closeDropdown();
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initProjectManagementDropdown
    );
} else {
    initProjectManagementDropdown();
}

/// =================================
// FLOOR PLAN DROPDOWN
// =================================

function initFloorPlanDropdown() {

    if (document.body.dataset.floorPlanHandlerAttached === "true") {
        return;
    }

    document.body.dataset.floorPlanHandlerAttached = "true";

    document.addEventListener("click", event => {

        const toggle = event.target.closest(
            "#homeFloorPlanMenuToggle"
        );

        const dropdown = document.getElementById(
            "homeFloorPlanDropdown"
        );

        const menuToggle = document.getElementById(
            "homeFloorPlanMenuToggle"
        );

        if (!dropdown || !menuToggle) return;

        // OPEN / CLOSE
        if (toggle) {

            event.preventDefault();
            event.stopPropagation();

            // Close Project Actions dropdown
            const projectDropdown = document.getElementById(
                "projectManagementDropdown"
            );

            const projectToggle = document.getElementById(
                "projectManagementToggle"
            );

            if (projectDropdown) {
                projectDropdown.style.display = "none";
            }

            projectToggle?.setAttribute("aria-expanded", "false");

            const isOpen = dropdown.style.display === "block";

            dropdown.style.display = isOpen ? "none" : "block";

            menuToggle.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );

            return;
        }

        // CLICK INSIDE DROPDOWN
        if (dropdown.contains(event.target)) {

            const button = event.target.closest("button");

            if (button) {
                dropdown.style.display = "none";

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );
            }

            return;
        }

        // CLICK OUTSIDE
        dropdown.style.display = "none";

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

    });
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initFloorPlanDropdown
    );
} else {
    initFloorPlanDropdown();
}




function initProjectHeaderCloseButton() {
    const button = document.getElementById("projectHeaderCloseButton");
    if (!button || button.dataset.closeHandlerAttached === "true") return;

    button.dataset.closeHandlerAttached = "true";

    button.addEventListener("click", async event => {
        event.preventDefault();
        event.stopPropagation();

        if (typeof window.closeActiveProject === "function") {
            await window.closeActiveProject();
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initProjectHeaderCloseButton);
} else {
    initProjectHeaderCloseButton();
}


// ==================================================
// ACTIVE PROJECT HEADER DELETE
// ==================================================

function initProjectHeaderDeleteButton() {

    const deleteButton =
        document.getElementById(
            "projectHeaderDeleteButton"
        );


    if (!deleteButton) {
        return;
    }


    deleteButton.addEventListener(
        "click",
        event => {

            event.preventDefault();
            event.stopPropagation();


            const projectId =
                AppState?.project?.project_id ??
                AppState?.project?.projectId ??
                AppState?.project?.id ??
                null;


            if (!projectId) {

                console.error(
                    "❌ ACTIVE PROJECT ID NOT FOUND"
                );

                return;
            }


            // ==================================================
            // USE THE EXISTING DELETE FLOW
            // ==================================================

            if (
                typeof openDeleteProjectConfirm ===
                "function"
            ) {

                openDeleteProjectConfirm(
                    projectId
                );

                return;
            }


            if (
                typeof showDeleteProjectConfirm ===
                "function"
            ) {

                showDeleteProjectConfirm(
                    projectId
                );

                return;
            }


            console.error(
                "❌ EXISTING DELETE CONFIRM FUNCTION NOT FOUND"
            );
        }
    );
}


if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initProjectHeaderDeleteButton
    );

}
else {

    initProjectHeaderDeleteButton();

}

function closeDeleteProjectConfirm() {

    const popup =
        document.getElementById(
            "deleteProjectConfirmPopup"
        );


    if (
        popup
    ) {

        popup.style.display =
            "none";

        // RESTORE HOME WELLNESS NAVIGATION

        restoreHomeNavigationAfterModal();


        popup.setAttribute(
            "aria-hidden",
            "true"
        );


        // ==================================================
        // REMOVE KEYBOARD HANDLER
        // ==================================================

        if (
            popup._deleteProjectKeyHandler
        ) {

            document.removeEventListener(
                "keydown",
                popup._deleteProjectKeyHandler
            );

            popup._deleteProjectKeyHandler =
                null;
        }
    }


    // ==================================================
    // RESET
    // ==================================================

    pendingDeleteProjectId =
        null;


    // ==================================================
    // RESET BUTTON
    // ==================================================

    const confirmButton =
        document.getElementById(
            "deleteProjectConfirmButton"
        );


    if (
        confirmButton
    ) {

        confirmButton.disabled =
            false;

        confirmButton.textContent =
            "Delete Project";
    }
}

async function openExistingProject(
    projectId
) {

    console.log(
        "🔥 OPEN EXISTING PROJECT",
        {
            projectId
        }
    );


    if (
        !projectId
    ) {

        console.error(
            "❌ INVALID PROJECT ID"
        );

        return;
    }

    // ==================================================
    // PERSIST ACTIVE WORKSPACE PROJECT
    // ==================================================

    const currentWorkspace =
        window.AppMode?.current ||
        localStorage.getItem("workspaceMode") ||
        "business";

    if (currentWorkspace === "business") {
        localStorage.setItem(
            "business_project_id",
            String(projectId)
        );
    }


    try {

        // ==================================================
        // CLOSE POPUP
        // ==================================================

        const popup =
            document.getElementById(
                "openProjectPopup"
            );


        if (
            popup
        ) {

            popup.style.display =
                "none";
        }


        // ==================================================
        // LOAD PROJECT
        // ==================================================
        const businessLoadingOverlay =
            document.getElementById("businessLoadingOverlay");

        const homeLoadingOverlay =
            document.getElementById("homeLoadingOverlay");

        if (currentWorkspace === "business" && businessLoadingOverlay) {
            businessLoadingOverlay.style.display = "flex";
        }

        if (currentWorkspace === "home" && homeLoadingOverlay) {
            homeLoadingOverlay.style.display = "flex";
        }

        const loadResult = await loadProject(projectId);

        if (businessLoadingOverlay) {
            businessLoadingOverlay.style.display = "none";
        }

        if (homeLoadingOverlay) {
            homeLoadingOverlay.style.display = "none";
        }

        console.log(
            "[OPEN PROJECT LOAD RESULT]",
            {
                projectId,
                loadResult,
                appMode: window.AppMode?.current,
                activeProjectId: AppState?.project?.id,
                activeProjectType: AppState?.project?.type
            }
        );

        if (loadResult === false) {
            console.error(
                "[OPEN PROJECT] loadProject returned false",
                { projectId }
            );
            return;
        }


        document.body.classList.remove("project-popup-open");

        // ==================================================
        // REFRESH UI
        // ==================================================

        updateWorkspaceUI?.();
        updateProjectHeader?.();
        updateWorkflowUI?.();
        updateHomeWorkflow?.();
        updateHomeLocks?.();
        updateHomeEmptyPlanState?.();
        updateHomeProfessionalAssessment?.();
        requestRender?.();


    }

    catch (
    err
    ) {

        const businessLoadingOverlay =
            document.getElementById("businessLoadingOverlay");

        if (businessLoadingOverlay) {
            businessLoadingOverlay.style.display = "none";
        }

        console.error(
            "🔥 OPEN EXISTING PROJECT FAILED",
            err
        );

        alert(
            "Unable to open this project."
        );
    }
}


async function deleteProjectFromList(
    projectId
) {

    console.log(
        "🗑 DELETE BUTTON CLICKED",
        {
            projectId
        }
    );


    // ==================================================
    // CLOSE OPEN PROJECT POPUP
    // ==================================================

    closeProjectMenu?.();


    // ==================================================
    // OPEN DELETE CONFIRMATION
    // ==================================================

    openDeleteProjectConfirm(
        projectId
    );
}

// =====================================================
// 🔥 OPEN PROJECT
// =====================================================
//
// Opens an existing server project.
//
// IMPORTANT:
//
// openProject() does NOT rebuild the project.
// It only selects the project ID and delegates
// the actual loading to loadProject().
//
// =====================================================

async function openProject(
    projectId
) {

    console.log(
        "================================="
    );

    console.log(
        "🔥 OPEN PROJECT START",
        {
            projectId
        }
    );

    // ==================================================
    // 🔒 VALIDATE PROJECT ID
    // ==================================================

    if (
        projectId === null ||
        projectId === undefined ||
        projectId === ""
    ) {

        console.error(
            "🔥 OPEN PROJECT — INVALID PROJECT ID",
            projectId
        );

        return false;
    }

    // ==================================================
    // 🔥 NORMALIZE ID
    // ==================================================

    currentProjectId =
        String(
            projectId
        );

    // ==================================================
    // 🔥 PERSIST ACTIVE PROJECT
    // ==================================================

    localStorage.setItem(
        "project_id",
        currentProjectId
    );

    // ==================================================
    // 🔥 CLOSE PROJECT POPUP
    // ==================================================

    closeProjectMenu?.();

    // ==================================================
    // 🔥 LOAD PROJECT
    // ==================================================

    try {

        await loadProject();

    }

    catch (err) {

        console.error(
            "🔥 OPEN PROJECT LOAD FAILED",
            err
        );

        return false;
    }

    // Restore project metadata for normal project opening.
    document.body.classList.remove("pa-professional-assessment-open");

    // Preserve Professional Assessment context for returning later.
    // Deactivate the Assessment view while a regular Business Project is open.
    sessionStorage.removeItem("requestedWorkspace");

    // Deactivate stale Professional Assessment runtime context.
    // Keep sessionStorage context intact for returning to the assessment.
    window.professionalAssessmentCanvasProject = null;
    window.professionalAssessmentClientContext = null;
    window.professionalAssessmentData = null;

    // Hide Property Assessment workspace while a regular Business Project is open.
    const assessmentWorkspace = document.getElementById(
        "professionalAssessmentWorkspace"
    );

    if (assessmentWorkspace) {
        assessmentWorkspace.style.display = "none";
    }

    console.log("[BUSINESS PROJECT CONTEXT CHECK]", {
        activeProjectId:
            AppState.project?.project_id ?? AppState.project?.id ?? null,

        professionalCanvasProjectId:
            window.professionalAssessmentCanvasProject?.project_id ?? null,

        professionalAssessmentId:
            window.professionalAssessmentClientContext?.assessmentId ?? null,

        professionalClientProjectId:
            window.professionalAssessmentClientContext?.clientProjectId ?? null
    });
    // ==================================================
    // 🔥 COMPLETE
    // ==================================================

    console.log(
        "🔥 OPEN PROJECT COMPLETE",
        {
            projectId:
                currentProjectId,

            activeProjectId:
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

            floors:
                AppState.project
                    ?.floors
                    ?.length ||
                0
        }
    );

    console.log(
        "================================="
    );

    return true;
}

// ==================================================
// UPDATE CURRENT HOME PROPERTY CARD
// ==================================================

function updateHomeCurrentPropertyCard(property) {

    if (!property) return;

    const nameElement =
        document.getElementById("homeCurrentPropertyName");

    const referenceElement =
        document.getElementById("homeCurrentPropertyReference");

    const addressElement =
        document.getElementById("homeCurrentPropertyAddress");

    if (nameElement) {
        nameElement.textContent =
            property.name || "My Property";
    }

    if (referenceElement) {
        referenceElement.textContent =
            property.property_reference ||
            property.propertyReference ||
            "";
    }

    if (addressElement) {
        addressElement.textContent = [
            property.address,
            property.city,
            property.country
        ].filter(Boolean).join(", ");
    }
}


async function loadHomeProperties(preferredPropertyId = null) {

    const list = document.getElementById("homePropertiesList");
    const projectsList = document.getElementById("homeProjectsList");
    const projectsSubtitle = document.getElementById("homeProjectsPanelSubtitle");
    const createProjectBtn = document.getElementById("createNewHomeProjectBtn");

    // ==================================================
    // CREATE NEW PROPERTY
    // ==================================================

    const createPropertyBtn =
        document.getElementById("createNewPropertyBtn");

    if (createPropertyBtn) {

        createPropertyBtn.onclick = () => {

            closeProjectMenu();

            createProject({
                type: "home"
            });
        };
    }

    if (!list) {
        console.error("HOME PROPERTIES LIST NOT FOUND");
        return;
    }

    list.innerHTML = "";

    if (projectsList) projectsList.innerHTML = "";
    const subtitleText =
        document.getElementById("homeProjectsSubtitleText");

    const propertyNameElement =
        document.getElementById("homeProjectsPropertyName");

    if (subtitleText) {
        subtitleText.textContent =
            "Select a Property first, then choose a Home Project to open.";
    }

    subtitleText.classList.add("is-instruction");

    if (propertyNameElement) {
        propertyNameElement.textContent = "";
    }
    if (createProjectBtn) createProjectBtn.disabled = true;

    window.selectedHomeProperty = null;

    const currentPropertyName =
        document.getElementById("homeCurrentPropertyName");

    const currentPropertyReference =
        document.getElementById("homeCurrentPropertyReference");

    const currentPropertyAddress =
        document.getElementById("homeCurrentPropertyAddress");

    if (currentPropertyName) {
        currentPropertyName.textContent = "No Property selected";
    }

    if (currentPropertyReference) {
        currentPropertyReference.textContent = "";
    }

    if (currentPropertyAddress) {
        currentPropertyAddress.textContent = "";
    }

    try {

        const response = await fetch(
            `${API}/home/properties/mine`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}: Failed to load Properties`
            );
        }

        const data = await response.json();

        const properties = Array.isArray(data.properties)
            ? data.properties
            : [];

        if (!properties.length) {
            const empty = document.createElement("div");
            empty.className = "home-properties-empty";
            empty.textContent = "No Properties found.";
            list.appendChild(empty);
            return;
        }

        properties.forEach(property => {

            const item = document.createElement("button");
            item.type = "button";
            item.className = "home-property-item";

            item.dataset.propertyId =
                String(property.property_id || "");

            const title = document.createElement("div");
            title.className = "home-property-item-title";
            title.textContent =
                property.name || "My Property";

            // Property reference
            const reference = document.createElement("div");
            reference.className = "home-property-item-reference";
            reference.textContent =
                property.property_reference || "";

            // Property address
            const details = document.createElement("div");
            details.className = "home-property-item-details";

            details.textContent = [
                property.address,
                property.city,
                property.country
            ].filter(Boolean).join(", ");

            item.appendChild(title);

            if (reference.textContent) {
                item.appendChild(reference);
            }

            item.appendChild(details);

            item.addEventListener("click", () => {

                list.querySelectorAll(".home-property-item")
                    .forEach(element =>
                        element.classList.remove("active")
                    );

                item.classList.add("active");

                window.selectedHomeProperty = property;

                AppState.property = {
                    id: property.property_id,
                    propertyHealthRecordId: property.property_health_record_id,
                    name: property.name || "",
                    propertyType: property.property_type || "",
                    country: property.country || "",
                    city: property.city || "",
                    postalCode: property.postal_code || "",
                    address: property.address || "",
                    houseNumber: property.house_number || "",
                    unit: property.unit || "",
                    propertyReference: property.property_reference || ""
                };

                AppState.propertyHealthRecord = {
                    id: property.property_health_record_id,
                    phrReference: property.phr_reference || null
                };

                const currentPropertyName =
                    document.getElementById("homeCurrentPropertyName");

                const currentPropertyReference =
                    document.getElementById("homeCurrentPropertyReference");

                const currentPropertyAddress =
                    document.getElementById("homeCurrentPropertyAddress");

                if (currentPropertyName) {
                    currentPropertyName.textContent =
                        property.name || "My Property";
                }

                if (currentPropertyReference) {
                    currentPropertyReference.textContent =
                        property.property_reference || "";
                }

                if (currentPropertyAddress) {
                    currentPropertyAddress.textContent = [
                        property.address,
                        property.city,
                        property.country
                    ].filter(Boolean).join(", ");
                }

                renderHomeProjects(property);

                const subtitleText =
                    document.getElementById("homeProjectsSubtitleText");

                const propertyNameElement =
                    document.getElementById("homeProjectsPropertyName");

                if (subtitleText) {
                    subtitleText.textContent = "Projects for";
                }

                subtitleText.classList.remove("is-instruction");

                if (propertyNameElement) {
                    propertyNameElement.textContent =
                        property.name || property.property_reference || "";
                }

                if (createProjectBtn) {
                    createProjectBtn.disabled = false;
                }

                // Continue pending New Home Project creation.
                if (window.pendingHomeProjectCreation === true) {

                    window.pendingHomeProjectCreation = false;

                    createProject({
                        type: "home",
                        creationContext: "phr_new_project"
                    });
                }

                console.log(
                    "HOME PROPERTY SELECTED",
                    property
                );
            });

            list.appendChild(item);
        });

        // ==================================================
        // RESTORE PREVIOUSLY SELECTED PROPERTY
        // ==================================================

        if (preferredPropertyId) {

            const preferredItem =
                Array.from(
                    list.querySelectorAll(".home-property-item")
                ).find(
                    item =>
                        item.dataset.propertyId ===
                        String(preferredPropertyId)
                );

            if (preferredItem) {
                preferredItem.click();
            }
        }

        console.log(
            "HOME PROPERTIES LOADED",
            properties
        );

    } catch (error) {

        console.error(
            "FAILED TO LOAD HOME PROPERTIES",
            error
        );

        const message = document.createElement("div");
        message.className = "home-properties-empty";
        message.textContent = "Unable to load Properties. Please try again.";

        list.appendChild(message);
    }
}


async function openHomeProjectFromProperty(property, project) {

    if (!property?.property_id || !project?.id) {
        console.error("HOME PROJECT OPEN: Missing Property or Project ID");
        return false;
    }

    // Verify that this project belongs to the selected Property.
    const belongsToProperty =
        Array.isArray(property.projects) &&
        property.projects.some(
            item => String(item.id) === String(project.id)
        );

    if (!belongsToProperty) {
        console.error("HOME PROJECT OPEN: Project does not belong to selected Property.");
        return false;
    }

    try {

        console.log("OPENING HOME PROJECT", {
            propertyId: property.property_id,
            projectId: project.id,
            projectName: project.name
        });

        const loaded = await loadProject(project.id);

        // Restore the active Property context after loading its Home Project.
        window.selectedHomeProperty = property;

        AppState.property = {
            id: property.property_id,
            propertyHealthRecordId: property.property_health_record_id,
            name: property.name || "",
            propertyType: property.property_type || "",
            country: property.country || "",
            city: property.city || "",
            postalCode: property.postal_code || "",
            address: property.address || "",
            houseNumber: property.house_number || "",
            unit: property.unit || "",
            propertyReference: property.property_reference || ""
        };

        AppState.propertyHealthRecord = {
            id: property.property_health_record_id,
            phrReference: property.phr_reference || null
        };

        console.log("[PROPERTY CONTEXT RESTORED]", {
            propertyArgument: property,
            appStateProperty: AppState.property,
            selectedHomeProperty: window.selectedHomeProperty
        });

        if (!loaded) {
            throw new Error("Could not load selected Home Project.");
        }

        window.refreshPropertyHealthDashboard?.();

        const popup = document.getElementById("openProjectPopup");

        if (popup) {
            popup.style.display = "none";
            popup.setAttribute("aria-hidden", "true");
        }

        document.body.classList.remove("project-popup-open");

        console.log("[HOME WORKFLOW DEBUG]", {
            appMode: window.AppMode?.current,
            projectType: window.AppState?.project?.type,
            workflow: window.AppState?.project?.homeWorkflow,
            modal: !!document.getElementById("homeWorkflowSelectionModal")
        });

        // Show initial workflow selection after Home Project is fully loaded.
        window.openHomeWorkflowSelection?.();

        console.log("HOME PROJECT OPENED SUCCESSFULLY", {
            property: window.AppState.property,
            project: window.AppState.homeProject,
            propertyHealthRecord: window.AppState.propertyHealthRecord
        });

        return true;

    } catch (error) {

        console.error("HOME PROJECT OPEN FAILED:", error);

        alert(
            error.message ||
            "Could not open this Home Project."
        );

        return false;
    }
}


// =====================================================
// 🔥 OPEN PROJECT MENU
// =====================================================
async function openProjectMenu(propertyId = null, view = "properties") {

    const popup = document.getElementById("openProjectPopup");

    if (!popup) {
        console.error("OPEN PROJECT POPUP NOT FOUND");
        return;
    }

    if (popup.parentElement !== document.body) {
        document.body.appendChild(popup);
    }

    document.body.classList.add("project-popup-open");

    const mode = window.AppMode?.current || "business";

    console.log("PROJECT MENU CONTEXT CHECK", {
        mode: window.AppMode?.current,
        role: window.EMFProductContext?.account?.role,
        workspaceMode: localStorage.getItem("workspaceMode"),
        requestedWorkspace: sessionStorage.getItem("requestedWorkspace")
    });

    const chooser = document.getElementById("openProjectChooser");
    const listView = document.getElementById("openProjectListView");
    const clientView = document.getElementById("openClientPropertiesView");
    const homePropertiesView = document.getElementById("homePropertiesView");

    const backButton = popup.querySelector(".open-project-back-btn");

    const homeCancelButton =
        document.getElementById("homeCancelProjectSelectionBtn");

    if (homeCancelButton) {
        homeCancelButton.onclick = () => {
            closeProjectMenu();
        };
    }

    // Reset all views.
    if (clientView) clientView.style.display = "none";
    if (listView) listView.style.display = "none";
    if (homePropertiesView) homePropertiesView.style.display = "none";

    if (mode === "home") {

        if (chooser) chooser.style.display = "none";

        if (homePropertiesView) {
            homePropertiesView.style.display = "block";
        }

        if (backButton) backButton.style.display = "none";

    } else {

        if (chooser) chooser.style.display = "flex";

        if (backButton) backButton.style.display = "inline-flex";

    }

    popup.style.display = "flex";
    popup.setAttribute("aria-hidden", "false");

    if (mode === "home") {

        const preferredPropertyId =
            propertyId ||
            window.AppState?.property?.id ||
            window.selectedHomeProperty?.property_id ||
            null;
        // If no Property is currently selected, show the Property list first.
        if (view === "projects" && !preferredPropertyId) {
            view = "properties";
        }

        const propertiesPanel =
            homePropertiesView?.querySelector(".home-properties-panel");

        if (view === "projects") {

            homePropertiesView?.classList.add("projects-only-view");

            if (propertiesPanel) {
                propertiesPanel.style.display = "none";
            }

        } else {

            homePropertiesView?.classList.remove("projects-only-view");

            if (propertiesPanel) {
                propertiesPanel.style.display = "";
            }
        }

        await loadHomeProperties(preferredPropertyId);
    }

    console.log("OPEN PROJECT MENU READY", {
        mode,
        homePropertiesViewFound: !!homePropertiesView,
        propertyId
    });
}


function renderHomeProjects(property) {

    const list = document.getElementById("homeProjectsList");
    const subtitle = document.getElementById("homeProjectsPanelSubtitle");
    const createButton = document.getElementById("createNewHomeProjectBtn");
    const openButton = document.getElementById("homeOpenSelectedProjectBtn");
    const cancelButton = document.getElementById("homeCancelProjectSelectionBtn");

    if (!list || !property) return;

    list.innerHTML = "";

    document.querySelectorAll(".home-project-menu").forEach(menu => {
        menu.remove();
    });

    // ==================================================
    // PROJECT DATA
    // ==================================================

    const projects = Array.isArray(property.projects)
        ? property.projects
        : [];

    const activeProjectId = String(
        window.currentProjectId ||
        AppState?.project?.project_id ||
        AppState?.project?.id ||
        ""
    );

    window.selectedHomeProject = null;

    if (openButton) {
        openButton.disabled = true;
    }

    const subtitleText =
        document.getElementById("homeProjectsSubtitleText");

    const propertyNameElement =
        document.getElementById("homeProjectsPropertyName");

    if (subtitleText) {
        subtitleText.textContent = "Projects for";
    }

    if (propertyNameElement) {
        propertyNameElement.textContent =
            property.name || property.property_reference || "";
    }

    // ==================================================
    // CREATE NEW HOME PROJECT
    // ==================================================

    if (createButton) {

        createButton.disabled = false;

        createButton.onclick = () => {

            if (
                !property?.property_id ||
                !property?.property_health_record_id
            ) {
                alert("This Property is missing its Property Health Record.");
                return;
            }

            AppState.property = {
                id: property.property_id,
                propertyHealthRecordId: property.property_health_record_id,
                name: property.name || "",
                propertyType: property.property_type || "",
                country: property.country || "",
                city: property.city || "",
                postalCode: property.postal_code || "",
                address: property.address || "",
                houseNumber: property.house_number || "",
                unit: property.unit || "",
                propertyReference: property.property_reference || ""
            };

            AppState.propertyHealthRecord = {
                id: property.property_health_record_id,
                phrReference: property.phr_reference || null
            };

            closeProjectMenu();

            createProject({
                type: "home",
                creationContext: "phr_new_project"
            });
        };
    }

    // ==================================================
    // EMPTY STATE
    // ==================================================

    if (!projects.length) {

        const empty = document.createElement("div");
        empty.textContent = "No Home Projects for this Property yet.";
        empty.className = "home-properties-empty";

        list.appendChild(empty);
    }

    // ==================================================
    // PROJECT ROWS
    // ==================================================

    projects.forEach(project => {

        const projectId = String(project.id);

        const timestamp = project.updated_at || project.created_at;
        const projectTimestamp = timestamp
            ? new Date(timestamp).getTime()
            : 0;

        const now = Date.now();

        const isNewProject =
            projectTimestamp > 0 &&
            now >= projectTimestamp &&
            (now - projectTimestamp) <= 7 * 24 * 60 * 60 * 1000;

        const isCurrentlyWorking =
            projectId === activeProjectId;

        // ROW
        const item = document.createElement("div");

        item.className = "home-project-item";
        item.dataset.projectId = projectId;

        // SELECT BUTTON
        const selectButton = document.createElement("button");

        selectButton.type = "button";
        selectButton.className = "home-project-select";

        const radio = document.createElement("span");
        radio.className = "home-project-radio";

        const content = document.createElement("span");
        content.className = "home-project-content";

        const title = document.createElement("span");
        title.className = "home-project-item-title";
        title.textContent =
            project.name || `Home Project #${projectId}`;

        const meta = document.createElement("span");
        meta.className = "home-project-meta";

        const details = document.createElement("span");
        details.className = "home-project-item-details";
        details.textContent = `Project #${projectId}`;

        const badges = document.createElement("span");
        badges.className = "home-project-badges";

        if (isCurrentlyWorking) {

            const workingBadge = document.createElement("span");
            workingBadge.className = "home-project-working-badge";
            workingBadge.textContent = "Currently Working";

            badges.appendChild(workingBadge);
        }

        if (isNewProject) {

            const newBadge = document.createElement("span");
            newBadge.className = "home-project-new-badge";
            newBadge.textContent = "NEW";

            badges.appendChild(newBadge);
        }

        content.appendChild(title);

        meta.appendChild(details);

        if (badges.childElementCount) {
            meta.appendChild(badges);
        }

        content.appendChild(meta);

        selectButton.appendChild(radio);
        selectButton.appendChild(content);

        // THREE-DOT MENU
        const menuWrapper = document.createElement("div");
        menuWrapper.className = "home-project-menu-wrapper";

        const menuButton = document.createElement("button");
        menuButton.type = "button";
        menuButton.className = "home-project-menu-button";
        menuButton.textContent = "⋮";
        menuButton.setAttribute("aria-label", "Project actions");

        const menu = document.createElement("div");
        menu.className = "home-project-menu";
        menu.hidden = true;

        const addMenuAction = (label, action, disabled = false) => {

            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.disabled = disabled;

            button.addEventListener("click", event => {
                event.stopPropagation();
                menu.hidden = true;
                action();
            });

            menu.appendChild(button);
        };

        addMenuAction("Open Project", () => {
            openHomeProjectFromProperty(property, project);
        });

        addMenuAction("Rename", () => {
            renameProjectFromList(projectId, project.name);
        });

        addMenuAction("Duplicate", () => {
            alert("Project duplication will be implemented in the next step.");
        }, true);

        addMenuAction("Delete", () => {
            deleteProjectFromList(projectId);
        });

        menuButton.addEventListener("click", event => {

            event.stopPropagation();

            // Select this project first.
            selectButton.click();

            // Close all other project menus.
            document.querySelectorAll(".home-project-menu").forEach(otherMenu => {
                otherMenu.hidden = true;
            });

            // Position menu relative to the clicked three-dot button.
            const rect = menuButton.getBoundingClientRect();

            menu.hidden = false;
            menu.style.position = "fixed";
            menu.style.zIndex = "100000";
            menu.style.left = "auto";
            menu.style.right = "auto";

            const menuWidth = 175;
            const menuHeight = menu.offsetHeight || 180;

            const left = Math.max(
                8,
                Math.min(
                    rect.right - menuWidth,
                    window.innerWidth - menuWidth - 8
                )
            );

            const top =
                rect.bottom + menuHeight > window.innerHeight - 8
                    ? Math.max(8, rect.top - menuHeight)
                    : rect.bottom + 5;

            menu.style.left = `${left}px`;
            menu.style.top = `${top}px`;
        });

        menuWrapper.appendChild(menuButton);

        const projectPopup =
            document.getElementById("openProjectPopup");

        if (projectPopup) {
            projectPopup.appendChild(menu);
        } else {
            document.body.appendChild(menu);
        }

        item.appendChild(selectButton);
        item.appendChild(menuWrapper);

        // SELECT PROJECT — DO NOT OPEN
        selectButton.addEventListener("click", () => {

            list.querySelectorAll(".home-project-item")
                .forEach(row => row.classList.remove("selected"));

            item.classList.add("selected");

            window.selectedHomeProject = {
                property,
                project
            };

            if (openButton) {
                openButton.disabled = false;
            }
        });

        list.appendChild(item);

        // Automatically select the currently active project.
        if (isCurrentlyWorking) {
            selectButton.click();
        }
    });

    // ==================================================
    // GLOBAL OPEN BUTTON
    // ==================================================

    if (openButton) {

        openButton.onclick = async () => {

            const selected = window.selectedHomeProject;

            if (!selected?.property || !selected?.project) {
                return;
            }

            await openHomeProjectFromProperty(
                selected.property,
                selected.project
            );
        };
    }

    // ==================================================
    // CANCEL BUTTON
    // ==================================================

    if (cancelButton) {
        cancelButton.onclick = () => {
            closeProjectMenu();
        };
    }

    // Close project menus when clicking outside.
    if (!window.homeProjectMenuOutsideHandlerBound) {

        window.homeProjectMenuOutsideHandlerBound = true;

        document.addEventListener("click", event => {

            if (
                event.target.closest(".home-project-menu") ||
                event.target.closest(".home-project-menu-button")
            ) {
                return;
            }

            document.querySelectorAll(".home-project-menu").forEach(menu => {
                menu.hidden = true;
            });
        });
    }
}



async function showBusinessProjectList() {

    const chooser = document.getElementById("openProjectChooser");
    const listView = document.getElementById("openProjectListView");
    const clientView = document.getElementById("openClientPropertiesView");

    if (chooser) chooser.style.display = "none";
    if (clientView) clientView.style.display = "none";
    if (listView) listView.style.display = "block";

    await loadProjectList();
}


function showOpenProjectChooser() {

    const chooser = document.getElementById("openProjectChooser");
    const listView = document.getElementById("openProjectListView");
    const clientView = document.getElementById("openClientPropertiesView");

    if (chooser) chooser.style.display = "flex";
    if (listView) listView.style.display = "none";
    if (clientView) clientView.style.display = "none";

}


async function showClientPropertiesList() {

    // Client Properties is available only in Business mode.
    if ((window.AppMode?.current || "business") !== "business") {
        console.warn("Client Properties is available only in Business mode.");
        return;
    }

    const chooser = document.getElementById("openProjectChooser");
    const businessView = document.getElementById("openProjectListView");
    const clientView = document.getElementById("openClientPropertiesView");
    const container = document.getElementById("clientPropertiesList");

    if (!clientView || !container) {
        console.error("Client Properties view elements not found.");
        return;
    }

    const sortSelect = document.getElementById(
        "clientAssessmentSortSelect"
    );

    if (sortSelect && !sortSelect.dataset.bound) {

        sortSelect.dataset.bound = "1";

        sortSelect.addEventListener("change", () => {
            showClientPropertiesList();
        });
    }

    if (chooser) chooser.style.display = "none";
    if (businessView) businessView.style.display = "none";

    clientView.style.display = "block";
    const popupTitle = document.getElementById("openProjectPopupTitle");
    const popupSubtitle = document.getElementById("openProjectPopupSubtitle");

    if (popupTitle) {
        popupTitle.textContent = "Open Client Properties";
    }

    if (popupSubtitle) {
        popupSubtitle.textContent =
            "View properties shared with you and your professional assessments";
    }
    container.innerHTML = "<p>Loading client properties...</p>";

    try {

        const response = await fetch(
            `${API}/professional-properties/mine`,
            {
                method: "GET",
                cache: "no-store",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error(
                `Request failed: ${response.status}`
            );
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.properties)) {
            throw new Error("Invalid Client Properties response.");
        }

        container.replaceChildren();

        if (data.properties.length === 0) {
            container.innerHTML = `
                <p style="padding:20px;color:#64748b;">
                    No client properties found.
                </p>
            `;
            return;
        }

        data.properties.forEach(property => {

            const card = document.createElement("div");
            card.className = "open-project-item";

            card.style.flexDirection = "column";
            card.style.alignItems = "stretch";

            const info = document.createElement("div");
            info.className = "open-project-info";

            info.style.width = "100%";

            const title = document.createElement("div");
            title.className = "open-project-name";
            title.textContent = property.property_name || "Unnamed Property";
            title.style.fontSize = "16px";
            title.style.fontWeight = "700";

            const meta = document.createElement("div");
            meta.className = "open-project-meta";

            const location = [
                property.city,
                property.country
            ].filter(Boolean).join(", ");

            meta.textContent = [
                property.property_reference,
                location
            ].filter(Boolean).join(" · ");

            info.append(title, meta);

            const assessments = document.createElement("div");
            assessments.style.cssText =
                "margin-top:12px;display:flex;flex-direction:column;gap:8px;";

            assessments.style.width = "100%";


            const sortMode = sortSelect?.value || "newest";

            const assessmentItems = [...(property.assessments || [])];

            function getAssessmentDate(assessment) {
                const value =
                    assessment.updated_at ||
                    assessment.created_at ||
                    null;

                if (!value) return 0;

                const timestamp = new Date(value).getTime();

                return Number.isNaN(timestamp) ? 0 : timestamp;
            }

            assessmentItems.sort((a, b) => {

                if (sortMode === "name_asc") {
                    return (a.assessment_project_name || "")
                        .localeCompare(
                            b.assessment_project_name || "",
                            undefined,
                            { sensitivity: "base" }
                        );
                }

                if (sortMode === "name_desc") {
                    return (b.assessment_project_name || "")
                        .localeCompare(
                            a.assessment_project_name || "",
                            undefined,
                            { sensitivity: "base" }
                        );
                }

                const dateA = getAssessmentDate(a);
                const dateB = getAssessmentDate(b);

                if (sortMode === "oldest") {
                    return dateA - dateB;
                }

                return dateB - dateA;
            });

            let showAllAssessments = false;


            function renderAssessments() {

                assessments.replaceChildren();

                const visibleAssessments = showAllAssessments
                    ? assessmentItems
                    : assessmentItems.slice(0, 4);

                visibleAssessments.forEach(assessment => {

                    const row = document.createElement("div");
                    row.style.cssText =
                        "display:flex;align-items:center;justify-content:space-between;" +
                        "gap:12px;padding:10px;border-top:1px solid #e2e8f0;";

                    const details = document.createElement("div");

                    const projectTitle = document.createElement("div");
                    projectTitle.style.cssText =
                        "font-size:14px;font-weight:600;color:#1e293b;";

                    projectTitle.textContent =
                        assessment.assessment_project_name || "Professional Assessment";

                    const reference = document.createElement("div");
                    reference.style.cssText =
                        "font-size:11px;color:#94a3b8;margin-top:2px;";

                    const assessmentDate =
                        assessment.created_at || assessment.updated_at || null;

                    let formattedAssessmentDate = "";

                    if (assessmentDate) {
                        const date = new Date(assessmentDate);

                        if (!Number.isNaN(date.getTime())) {
                            formattedAssessmentDate = date.toLocaleDateString(
                                undefined,
                                {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric"
                                }
                            );
                        }
                    }

                    reference.textContent = [
                        `Assessment #${assessment.assessment_id}`,
                        assessment.display_reference,
                        formattedAssessmentDate
                    ].filter(Boolean).join(" · ");

                    const status = document.createElement("div");
                    status.style.cssText =
                        "display:flex;align-items:center;gap:7px;margin-top:5px;";

                    const assessmentStatus = document.createElement("span");
                    assessmentStatus.textContent =
                        assessment.assessment_status || "Unknown";

                    assessmentStatus.style.cssText =
                        "font-size:11px;font-weight:600;padding:3px 7px;" +
                        "border-radius:5px;background:#fff7ed;color:#c2410c;";

                    const accessStatus = document.createElement("span");
                    const isActive = !!assessment.has_active_unlock;

                    accessStatus.textContent =
                        isActive ? "Active access" : "Expired access";

                    accessStatus.style.cssText =
                        "font-size:11px;font-weight:600;padding:3px 7px;" +
                        "border-radius:5px;" +
                        (isActive
                            ? "background:#ecfdf5;color:#047857;"
                            : "background:#f1f5f9;color:#64748b;");

                    status.append(assessmentStatus, accessStatus);
                    details.append(projectTitle, reference, status);
                    row.appendChild(details);

                    if (isActive) {

                        const openButton = document.createElement("button");
                        openButton.type = "button";
                        openButton.className = "project-open-btn";
                        openButton.textContent = "Open Assessment";

                        openButton.addEventListener("click", () => {
                            window.openProfessionalAssessmentFromDashboard(
                                assessment.request_id,
                                assessment.project_id,
                                assessment.unlock_expires_at,
                                assessment.assessment_id
                            );
                        });

                        row.appendChild(openButton);

                    } else {

                        const historyLabel = document.createElement("span");
                        historyLabel.textContent = "History only";
                        historyLabel.style.cssText =
                            "font-size:12px;color:#94a3b8;font-weight:600;";

                        row.appendChild(historyLabel);
                    }

                    assessments.appendChild(row);
                });

                if (assessmentItems.length > 4) {

                    const toggleButton = document.createElement("button");
                    toggleButton.type = "button";

                    toggleButton.textContent = showAllAssessments
                        ? "Show less"
                        : `Show more (${assessmentItems.length - 4})`;

                    toggleButton.style.cssText =
                        "margin:10px auto 2px;display:block;" +
                        "border:none;background:transparent;" +
                        "color:#2563eb;font-size:13px;font-weight:600;" +
                        "cursor:pointer;padding:7px 12px;";

                    toggleButton.addEventListener("click", () => {
                        showAllAssessments = !showAllAssessments;
                        renderAssessments();
                    });

                    if (showAllAssessments) {
                        assessments.prepend(toggleButton);
                    } else {
                        assessments.appendChild(toggleButton);
                    }
                }
            }

            renderAssessments();

            card.append(info, assessments);
            container.appendChild(card);
        });

        console.log(
            "[CLIENT PROPERTIES] Loaded",
            data.properties.length,
            "properties"
        );

    } catch (error) {

        console.error(
            "[CLIENT PROPERTIES] Loading failed:",
            error
        );

        container.innerHTML = `
            <p style="padding:20px;color:#dc2626;">
                Unable to load client properties. Please try again.
            </p>
        `;
    }
}

window.showClientPropertiesList = showClientPropertiesList;


// =====================================================
// 🔥 CLOSE PROJECT MENU
// =====================================================

function closeProjectMenu() {

    document.body.classList.remove(
        "project-popup-open"
    );

    const popup =
        document.getElementById(
            "openProjectPopup"
        );

    if (
        popup
    ) {

        popup.style.display =
            "none";
    }
}

// Close Open Project popup with Escape key
if (!window.projectPopupEscapeBound) {

    window.projectPopupEscapeBound = true;

    document.addEventListener("keydown", (event) => {

        if (event.key !== "Escape") return;

        const popup = document.getElementById("openProjectPopup");

        if (!popup || popup.style.display === "none") return;

        closeProjectMenu();
    });
}

window.closeProjectMenu =
    closeProjectMenu;


async function refreshHomeReportEntitlement() {
    if (window.AppMode?.current !== "home") {
        return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
        return;
    }

    const projectId =
        AppState?.project?.project_id ??
        AppState?.project?.id ??
        AppState?.homeProject?.project_id ??
        AppState?.homeProject?.id ??
        null;

    if (!projectId) {
        console.warn(
            "HOME ENTITLEMENT: no active project"
        );
        return;
    }

    const API =
        window.location.hostname === "localhost" ||
            window.location.hostname === "127.0.0.1"
            ? "http://127.0.0.1:8000"
            : "https://emf-insight.onrender.com";

    try {
        const meRes = await fetch(
            `${API}/me?project_id=${encodeURIComponent(projectId)}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!meRes.ok) {
            console.warn(
                "HOME ENTITLEMENT: /me failed",
                meRes.status
            );
            return;
        }

        const me = await meRes.json();

        // PROPERTY HEALTH RECORD ACCESS
        window.homePhrAccessActive =
            me.home_phr_access_active === true;

        // SIMPLE PROPERTY EMF REPORT
        window.homeSimpleReportUnlocked =
            me.home_simple_report_unlocked === true;

        window.homeSimpleReportExpiresAt =
            me.home_simple_report_expires_at || null;

        window.homeSimpleReportPurchased =
            me.home_simple_report_purchased === true;

        window.homeSimpleReportUsageStatus =
            me.home_simple_report_usage_status || null;

        window.homeSimpleReportId =
            me.home_simple_report_id || null;

        window.homeSimpleReportProjectId =
            String(projectId);

        // MEASURE MY PROPERTY SUBSCRIPTION
        window.homeMeasureMonthlyProjectId = String(projectId);

        window.homeMeasureMonthlyActive =
            me.home_measure_monthly_active === true;

        window.homeMeasureMonthlyStartedAt =
            me.home_measure_monthly_started_at || null;

        window.homeMeasureMonthlyNextPaymentAt =
            me.home_measure_monthly_next_payment_at || null;

        window.homeMeasureMonthlyCancelAtPeriodEnd =
            me.home_measure_monthly_cancel_at_period_end === true;

        window.homeMeasureMonthlyStatus =
            me.home_measure_monthly_status || "not_purchased";

        window.homeMeasureMonthlyEndedAt =
            me.home_measure_monthly_ended_at || null;

        window.homeDeeperAnalysisPurchased =
            me.home_deeper_analysis_purchased === true;

        window.homeDeeperAnalysisUnlocked =
            me.home_deeper_analysis_unlocked === true;

        window.homeDeeperAnalysisCreditsPurchased =
            Number(me.home_deeper_analysis_credits_purchased || 0);

        window.homeDeeperAnalysisCreditsUsed =
            Number(me.home_deeper_analysis_credits_used || 0);

        window.homeDeeperAnalysisCreditsAvailable =
            Number(me.home_deeper_analysis_credits_available || 0);

        window.homeDeeperAnalysisUsageStatus =
            me.home_deeper_analysis_usage_status || null;

        window.homeFullReportUnlocked =
            me.home_full_report_unlocked === true;

        window.isAdmin =
            me.is_admin === true;

        window.EMFProductContext.account.role =
            me.role || null;

        window.EMFProductContext.account.isAdmin =
            me.is_admin === true;

        window.EMFProductContext.entitlements.homeFullReport =
            me.home_full_report_unlocked === true;

        window.EMFProductContext.entitlements.professionalDemo =
            me.professional_demo_active === true;

        updateEMFProductContext();

        window.HomeMeasurements?.renderHomeDeeperUnderstandingAccess?.();

        window.HomeMeasurements?.renderHomeMeasureSubscriptionAccess?.();

        window.updateHomeWorkflow?.();

        console.log(
            "HOME ENTITLEMENT REFRESHED:",
            {
                projectId,
                unlocked:
                    window.homeFullReportUnlocked,
                admin:
                    window.isAdmin
            }
        );

        requestAnimationFrame(() => {
            updateHomeProfessionalAssessment?.();
            updateHomeOutputState?.(
                window.homeFullReportUnlocked
            );
        });

    } catch (err) {
        console.error(
            "HOME ENTITLEMENT REFRESH FAILED:",
            err
        );
    }
}

window.refreshHomeReportEntitlement =
    refreshHomeReportEntitlement;


// =====================================================
// 🔥 LOAD PROFESSIONAL / BUSINESS PROJECT
// =====================================================

async function loadProject(
    projectId = null
) {

    // ==================================================
    // RESOLVE PROJECT ID BY CURRENT WORKSPACE
    // ==================================================

    const currentWorkspace =
        window.AppMode?.current ||
        localStorage.getItem("workspaceMode") ||
        "business";

    let resolvedHomeProjectId = null;

    if (currentWorkspace === "home") {

        const token =
            localStorage.getItem("token");

        let userId = null;

        try {
            userId =
                token
                    ? JSON.parse(
                        atob(
                            token.split(".")[1]
                        )
                    ).sub
                    : null;
        } catch (e) {
            console.warn(
                "⚠️ Could not resolve user ID for Home project"
            );
        }

        resolvedHomeProjectId =
            userId
                ? (
                    localStorage.getItem(
                        `home_project_id_${userId}`
                    ) ||
                    localStorage.getItem(
                        "homeProjectId"
                    )
                )
                : localStorage.getItem(
                    "homeProjectId"
                );
    }

    const resolvedProjectId =
        projectId ??
        currentProjectId ??
        (
            currentWorkspace === "home"
                ? resolvedHomeProjectId
                : localStorage.getItem(
                    "business_project_id"
                )
        );

    if (
        !resolvedProjectId
    ) {

        console.warn(
            "⚠️ NO BUSINESS PROJECT ID TO LOAD"
        );

        return false;
    }

    // CLOSE POPUPS FROM PREVIOUS PROJECT
    const indoorPopup = document.getElementById(
        "homeIndoorSourcePopup"
    );

    if (indoorPopup) {
        indoorPopup.style.display = "none";
    }

    window.activePopupSource = null;
    window.selectedIndoorSource = null;

    // ==================================================
    // SET CURRENT PROJECT ID
    // ==================================================

    currentProjectId =
        String(
            resolvedProjectId
        );

    console.log(
        "================================="
    );

    console.log(
        "🔥 LOAD BUSINESS PROJECT START",
        {
            projectId:
                currentProjectId
        }
    );

    try {

        // ==================================================
        // FETCH
        // ==================================================

        // ==================================================
        // FETCH BUSINESS PROJECT
        // ==================================================

        const projectUrl =
            `${API}/project/${currentProjectId}`;

        console.error(
            "🔥 BUSINESS PROJECT REQUEST",
            {
                API,
                projectUrl,
                projectId:
                    currentProjectId
            }
        );


        const res =
            await fetch(
                `${API}/project/${currentProjectId}`,
                {
                    method:
                        "GET",

                    headers:
                        getAuthHeaders()
                }
            );


        if (
            !res.ok
        ) {

            console.warn(
                "❌ BUSINESS PROJECT LOAD FAILED",
                {
                    status:
                        res.status,

                    projectId:
                        currentProjectId
                }
            );

            return false;
        }


        // ==================================================
        // RESPONSE
        // ==================================================

        const data =
            await res.json();

        console.log("PROJECT ACCESS API CHECK:", {
            projectId: currentProjectId,
            accessMode: data.access_mode,
            hasActiveUnlock: data.has_active_unlock,
            projectKeys: Object.keys(data.data || data.project || {})
        });

        // ==================================================
        // 🔥 RAW BUSINESS PROJECT RESPONSE DEBUG
        // ==================================================

        console.error(
            "🔥🔥🔥 RAW BUSINESS PROJECT RESPONSE",
            {
                hasData:
                    !!data.data,

                hasProject:
                    !!data.project,

                dataFloors:
                    Array.isArray(
                        data.data?.floors
                    )
                        ? data.data.floors.length
                        : null,

                projectFloors:
                    Array.isArray(
                        data.project?.floors
                    )
                        ? data.project.floors.length
                        : null,

                dataProjectId:
                    data.data?.project_id ??
                    data.data?.id ??
                    null,

                projectProjectId:
                    data.project?.project_id ??
                    data.project?.id ??
                    null,

                dataKeys:
                    data.data
                        ? Object.keys(
                            data.data
                        )
                        : [],

                projectKeys:
                    data.project
                        ? Object.keys(
                            data.project
                        )
                        : []
            }
        );

        console.error(
            "🔥🔥🔥 RAW FLOORS",
            data.data?.floors ??
            data.project?.floors ??
            null
        );

        const project =
            data.data ||
            data.project;

        if (
            !project
        ) {

            console.warn(
                "❌ NO BUSINESS PROJECT DATA"
            );

            return false;
        }

        // PROFESSIONAL ASSESSMENT ACCESS
        project.access_mode =
            data.access_mode || null;

        project.has_active_unlock =
            data.has_active_unlock ?? null;

        project.professional_assessment =
            data.professional_assessment || null;

        // ==================================================
        // NORMALIZE
        // ==================================================

        if (
            !Array.isArray(
                project.floors
            )
        ) {

            project.floors =
                [];
        }




        if (
            !Array.isArray(
                project.outdoorSources
            )
        ) {

            project.outdoorSources =
                [];
        }

        // ==================================================
        // ID
        // ==================================================

        const loadedProjectId =
            project.project_id ??
            project.id ??
            currentProjectId;

        project.project_id =
            loadedProjectId;

        project.id =
            loadedProjectId;

        currentProjectId =
            String(
                loadedProjectId
            );

        // ==================================================
        // TYPE
        // ==================================================

        const projectType =
            project.type ||
            project.project_type ||
            project.projectType ||
            "business";

        project.type =
            projectType;

        project.projectType =
            projectType;


        // ==================================================
        // 🔥 BUSINESS LEGACY FLOOR MIGRATION
        // ==================================================

        let floorMigrated =
            false;

        if (
            projectType ===
            "business"
        ) {

            if (
                project.floors.length ===
                0
            ) {

                const migratedFloor =
                    createDefaultFloor(
                        "Main Floor",
                        "professional"
                    );

                project.floors.push(
                    migratedFloor
                );

                project.currentFloorIndex =
                    0;

                floorMigrated =
                    true;

                console.error(
                    "🔥🔥🔥 BUSINESS FLOOR MIGRATION",
                    {
                        projectId:
                            currentProjectId,

                        floorId:
                            migratedFloor.id,

                        floorName:
                            migratedFloor.name,

                        floorCount:
                            project.floors.length
                    }
                );
            }
        }

        // ==================================================
        // WORKSPACE VALIDATION
        // ==================================================

        if (
            currentWorkspace === "business" &&
            projectType !== "business"
        ) {

            console.error(
                "❌ BUSINESS WORKSPACE RECEIVED NON-BUSINESS PROJECT",
                {
                    projectId:
                        loadedProjectId,

                    projectType
                }
            );

            return false;
        }

        if (
            currentWorkspace === "home" &&
            projectType !== "home"
        ) {

            console.error(
                "❌ HOME WORKSPACE RECEIVED NON-HOME PROJECT",
                {
                    projectId:
                        loadedProjectId,

                    projectType
                }
            );

            return false;
        }

        // ==================================================
        // DEBUG
        // ==================================================

        console.error(
            "🔥 LOADED BUSINESS PROJECT",
            {
                projectId:
                    loadedProjectId,

                projectType,

                floors:
                    project.floors.length,

                rooms:
                    project.floors.reduce(
                        (
                            total,
                            floor
                        ) =>
                            total +
                            (
                                floor.rooms
                                    ?.length ||
                                0
                            ),
                        0
                    )
            }
        );

        // ==================================================
        // HOME WELLNESS — WIFI EMISSION PROFILE MIGRATION
        // ==================================================

        if (currentWorkspace === "home" && projectType === "home") {

            let migratedWifiProfiles = 0;

            project.floors.forEach(floor => {

                if (!Array.isArray(floor.sources)) return;

                floor.sources.forEach(source => {

                    if (
                        source.type !== OBJECT_TYPES.WIFI_ROUTER ||
                        source.emissionProfile
                    ) {
                        return;
                    }

                    source.emissionProfile = {
                        methodologyVersion: "1.0",
                        modelStatus: "uncharacterized",

                        emissionCategories: [
                            "rf"
                        ],

                        components: [],

                        radioConfiguration: {
                            architecture: "unknown",
                            radios: []
                        },

                        antennaConfiguration: {
                            type: "unknown",
                            gainDbi: null,
                            radiationPattern: null,
                            orientation: "unknown"
                        },

                        transmissionProfile: {
                            operatingMode: "unknown",
                            dutyCycle: null,
                            activityPattern: "unknown",
                            temporalVariability: "unknown"
                        },

                        evidence: {
                            source: "not_available",
                            manufacturer: null,
                            model: null,
                            documentation: [],
                            confidence: "unknown"
                        },

                        uncertainty: {
                            level: "high",
                            reasons: [
                                "wifi_emission_parameters_unknown"
                            ]
                        }
                    };

                    migratedWifiProfiles++;
                });
            });

            if (migratedWifiProfiles > 0) {
                console.log(
                    "[WIFI EMISSION PROFILE MIGRATION]",
                    {
                        projectId: loadedProjectId,
                        migratedWifiProfiles
                    }
                );
            }
        }

        // ==================================================
        // CANONICAL ACTIVE PROJECT
        // ==================================================

        AppState.project =
            project;

        // ==================================================
        // REAL PROJECT — CLEAR DEMO WORKSPACE EXPERIENCE
        // ==================================================

        if (
            currentWorkspace === "business" &&
            projectType === "business"
        ) {
            const realExperience = {
                mode: "real",
                projectId: String(loadedProjectId)
            };

            AppState.workspaceExperience =
                realExperience;

            window.EMFWorkspaceExperience =
                realExperience;

            window.EMFBusinessDemo =
                false;

            if (window.WorkspaceAccess) {
                window.WorkspaceAccess.mode =
                    "business";
            }

            console.log(
                "🏢 REAL BUSINESS PROJECT EXPERIENCE",
                realExperience
            );
        }

        // ==================================================
        // WORKSPACE-SPECIFIC PROJECT STATE
        // ==================================================

        if (currentWorkspace === "home") {

            AppState.homeProject =
                project;

            // ==================================================
            // REAL HOME PROJECT — CLEAR DEMO WORKSPACE EXPERIENCE
            // ==================================================

            const realExperience = {
                mode: "real",
                workspace: "home",
                projectId: String(loadedProjectId)
            };

            AppState.workspaceExperience =
                realExperience;

            window.EMFWorkspaceExperience =
                realExperience;

            window.EMFHomeDemo =
                false;

            if (window.WorkspaceAccess) {
                window.WorkspaceAccess.mode =
                    "home";
            }

            console.log(
                "🏠 REAL HOME PROJECT EXPERIENCE",
                realExperience
            );

            // ==================================================
            // RESTORE CANONICAL PROPERTY FROM HOME PROJECT
            // ==================================================

            // Start with a clean Property state for the newly loaded Home Project.
            AppState.property = {};

            if (
                window.AppState?.property
            ) {


                AppState.property.id =
                    project.propertyId ||
                    AppState.property.id ||
                    window.PhiIdFactory?.createPropertyId?.() ||
                    null;

                project.propertyId =
                    AppState.property.id;

                AppState.property.propertyHealthRecordId =
                    project.propertyHealthRecordId ||
                    AppState.property.propertyHealthRecordId ||
                    null;

                AppState.property.createdAt =
                    project.propertyCreatedAt ||
                    AppState.property.createdAt ||
                    null;

                AppState.property.name =
                    project.propertyName ||
                    project.name ||
                    "";

                if (!AppState.property.createdAt) {
                    AppState.property.createdAt =
                        new Date().toISOString();
                }


                AppState.property.propertyType =
                    project.propertyType ||
                    "";

                AppState.property.country =
                    project.country ||
                    "";

                AppState.property.state =
                    project.state ||
                    "";

                AppState.property.region =
                    project.region ||
                    "";

                AppState.property.city =
                    project.city ||
                    "";

                AppState.property.postalCode =
                    project.postalCode ||
                    "";

                AppState.property.address =
                    project.address ||
                    "";

                AppState.property.houseNumber = project.houseNumber || "";

                AppState.property.unit =
                    project.unit ||
                    "";


                // ==================================================
                // RESTORE PROPERTY AND PROPERTY HEALTH RECORD FROM API
                // ==================================================

                if (data.property) {
                    Object.assign(
                        AppState.property,
                        data.property
                    );
                }

                AppState.property.id =
                    data.property?.property_id ||
                    data.property?.id ||
                    project.propertyId ||
                    null;

                project.propertyId = AppState.property.id;

                AppState.propertyHealthRecord =
                    data.propertyHealthRecord || null;

                // UPDATE CURRENT PROPERTY IN HOME SIDEBAR
                updateHomeCurrentPropertyCard(
                    AppState.property
                );

                console.log(
                    "🏠 HOME PROPERTY HEALTH RECORD RESTORED:",
                    {
                        property: AppState.property,
                        propertyHealthRecord:
                            AppState.propertyHealthRecord
                    }
                );


                // ==================================================
                // RESTORE CANONICAL PROPERTY ASSESSMENT
                // ==================================================

                AppState.propertyAssessment = {
                    id: null,
                    propertyId: null,
                    propertyHealthRecordId: null,
                    type: "property",
                    assessmentContext: "home",
                    zones: [],
                    sources: [],
                    sessions: [],
                    workflow: {},
                    settings: {},
                    reports: [],
                    analysis: null
                };

                const assessment =
                    AppState.propertyAssessment;


                const backendAssessment =
                    Array.isArray(data.assessments)
                        ? data.assessments.find(
                            item =>
                                String(item.id) ===
                                String(project.assessmentId)
                        ) || null
                        : null;

                if (backendAssessment) {

                    // Preserve existing Home assessment data.
                    Object.assign(
                        assessment,
                        backendAssessment.data || {}
                    );

                    // Restore canonical backend identity.
                    assessment.id =
                        backendAssessment.id;

                    assessment.propertyId =
                        data.property?.id ||
                        AppState.property.id;

                    assessment.propertyHealthRecordId =
                        data.propertyHealthRecord?.id ||
                        AppState.property.propertyHealthRecordId;

                    assessment.type = "property";
                    assessment.assessmentContext = "home";

                    console.log(
                        "🏠 BACKEND HOME ASSESSMENT RESTORED",
                        {
                            id: assessment.id,
                            status: backendAssessment.status,
                            assessment
                        }
                    );
                }


                // Restore the assessment identity from this project.
                if (project.assessmentId) {
                    assessment.id = project.assessmentId;
                } else {
                    assessment.id =
                        window.PhiIdFactory?.createPropertyAssessmentId?.() ||
                        `property_assessment_${Date.now()}`;

                    project.assessmentId = assessment.id;

                    console.warn(
                        "⚠️ HOME PROJECT HAD NO ASSESSMENT ID. CREATED FALLBACK:",
                        assessment.id
                    );
                }

                // Link assessment to the active Property and PHR.
                assessment.propertyId =
                    AppState.property.id;

                assessment.propertyHealthRecordId =
                    AppState.property.propertyHealthRecordId;

                assessment.type = "property";
                assessment.assessmentContext = "home";

                console.log(
                    "🏠 CANONICAL HOME ASSESSMENT RESTORED:",
                    assessment
                );

                console.log(
                    "🔥 CANONICAL PROPERTY RESTORED:",
                    AppState.property
                );
            }

            // Home project is now canonical and active.
            // Refresh the project-scoped Full Report entitlement.
            await refreshHomeReportEntitlement();

        } else {

            AppState.businessProject =
                project;

            localStorage.setItem(
                "business_project_id",
                String(
                    projectId
                )
            );
        }

        // ==================================================
        // SYNC EMF PRODUCT CONTEXT
        // ==================================================

        if (
            typeof window.updateEMFProductContext === "function"
        ) {
            window.updateEMFProductContext();
        }



        // ==================================================
        // 🔥 PERSIST BUSINESS FLOOR MIGRATION
        // ==================================================

        if (
            floorMigrated
        ) {

            console.error(
                "🔥🔥🔥 SAVING MIGRATED BUSINESS FLOOR",
                {
                    projectId:
                        currentProjectId,

                    floors:
                        project.floors.length,

                    floorId:
                        project.floors[0]?.id,

                    floorName:
                        project.floors[0]?.name
                }
            );

            try {

                await saveProject();

                console.error(
                    "🔥🔥🔥 BUSINESS FLOOR MIGRATION SAVED",
                    {
                        projectId:
                            currentProjectId,

                        floors:
                            project.floors.length
                    }
                );

            }
            catch (
            migrationError
            ) {

                console.error(
                    "❌ BUSINESS FLOOR MIGRATION SAVE FAILED",
                    migrationError
                );
            }
        }
        // ==================================================
        // DO NOT TOUCH HOME
        // ==================================================
        //
        // NEVER:
        //
        // AppState.homeProject = project
        //
        // ==================================================

        // ==================================================
        // WORKSPACE PROJECT ID
        // ==================================================

        if (currentWorkspace === "home") {

            // ------------------------------------------------
            // USER-SPECIFIC HOME PROJECT ID
            // ------------------------------------------------

            const token =
                localStorage.getItem("token");

            let userId = null;

            try {
                userId =
                    token
                        ? JSON.parse(
                            atob(
                                token.split(".")[1]
                            )
                        ).sub
                        : null;
            } catch (e) {
                console.warn(
                    "⚠️ Could not resolve user ID for Home project ID"
                );
            }

            if (userId) {

                localStorage.setItem(
                    `home_project_id_${userId}`,
                    String(loadedProjectId)
                );

            }

            // ------------------------------------------------
            // LEGACY HOME PROJECT ID
            // Keep temporarily for compatibility
            // ------------------------------------------------

            localStorage.setItem(
                "homeProjectId",
                String(
                    loadedProjectId
                )
            );

        } else {

            localStorage.setItem(
                "business_project_id",
                String(
                    loadedProjectId
                )
            );
        }

        // ==================================================
        // PRESERVE CURRENT WORKSPACE
        // ==================================================

        window.AppMode.current =
            currentWorkspace;

        localStorage.setItem(
            "workspaceMode",
            currentWorkspace
        );

        // ==================================================
        // GLOBAL
        // ==================================================

        window.project =
            project;

        // ==================================================
        // FLOOR STATE
        // ==================================================

        if (
            project.floors.length > 0
        ) {

            const savedIndex =
                project.currentFloorIndex;

            if (
                savedIndex ===
                undefined ||
                savedIndex ===
                null ||
                savedIndex < 0 ||
                savedIndex >=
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

        // ==================================================
        // FLOOR DEBUG
        // ==================================================

        console.error(
            "🔥 LOADED BUSINESS FLOORS",
            project.floors.map(
                (
                    floor,
                    index
                ) => ({

                    index,

                    id:
                        floor.id,

                    name:
                        floor.name,

                    image:
                        !!floor.image,

                    imageConstructor:
                        floor.image?.constructor?.name,

                    imageData:
                        !!floor.imageData,

                    imageDataType:
                        typeof floor.imageData,

                    imageDataConstructor:
                        floor.imageData?.constructor?.name,

                    imageDataLength:
                        typeof floor.imageData === "string"
                            ? floor.imageData.length
                            : null,

                    imageFileName:
                        floor.imageFileName,

                    rooms:
                        floor.rooms
                            ?.length ||
                        0,

                    zones:
                        floor.zones
                            ?.length ||
                        0,

                    sources:
                        floor.sources
                            ?.length ||
                        0,

                    scaleConfirmed:
                        floor.scaleConfirmed,

                    currentScale:
                        floor.currentScale
                })
            )
        );

        // ==================================================
        // RESET TRANSIENT STATE
        // ==================================================

        window.scalePoints =
            [];

        AppState.ui.roomDraft =
            null;

        AppState.ui.zoneDraft =
            null;

        window.currentRoom =
            null;

        window.currentZone =
            null;

        selectedRoom =
            null;

        AppState.ui.selectedZone =
            null;

        selectedSource =
            null;

        AppState.ui.selectedSource =
            null;

        // ==================================================
        // LOAD CURRENT BUSINESS FLOOR IMAGE
        // ==================================================

        const floor =
            getCurrentFloor?.();

        if (
            floor
        ) {

            console.error(
                "🔥 BUSINESS FLOOR IMAGE RESTORE",
                {
                    floorId:
                        floor.id,

                    floorName:
                        floor.name,

                    hasImage:
                        !!floor.image,

                    hasImageData:
                        !!floor.imageData,

                    imageFileName:
                        floor.imageFileName
                }
            );

            loadFloorImage(
                floor
            );
        }
        else {

            window.planImage =
                null;

            console.warn(
                "⚠️ BUSINESS PROJECT HAS NO ACTIVE FLOOR"
            );
        }

        // ==================================================
        // UI
        // ==================================================

        renderBusinessFloorTabs?.();

        renderFloorTabs?.();

        updateProjectHeader?.();
        updateWorkspaceUI?.();

        updateWorkflowUI?.();

        updateHomeWorkflow?.();

        updateHomeLocks?.();

        updateCurrentExposure?.();


        // ============================================
        // BUSINESS RIGHT SIDEBAR VISIBILITY
        // ============================================

        const professionalRightSidebar = document.getElementById(
            "professionalRightSidebar"
        );

        const professionalSidebarTop = document.querySelector(
            "#professionalRightSidebar .professional-sidebar-top"
        );

        const activeProjectId =
            AppState.project?.project_id ??
            AppState.project?.projectId ??
            AppState.project?.id;

        const assessmentProjectId =
            window.professionalAssessmentCanvasProject?.project_id ??
            window.professionalAssessmentCanvasProject?.projectId ??
            window.professionalAssessmentCanvasProject?.id;

        const isActiveAssessmentProject =
            activeProjectId != null &&
            assessmentProjectId != null &&
            String(activeProjectId) === String(assessmentProjectId);

        const isExistingHomeAssessment =
            window.professionalAssessmentData?.assessment_mode === "existing_home";

        // Show sidebar for active Business project.
        if (
            professionalRightSidebar &&
            projectType === "business"
        ) {
            professionalRightSidebar.style.display = "flex";
        }

        // Client Home Layers only for the active Existing Home Assessment.
        if (professionalSidebarTop) {
            professionalSidebarTop.style.display =
                isActiveAssessmentProject && isExistingHomeAssessment
                    ? "flex"
                    : "none";
        }
        requestAnimationFrame(() => {

            resizeCanvasSafe?.();

            observeCanvasResize?.();

            requestRender?.();

        });



        if (currentWorkspace === "home") {

            // LOAD ACTIVE MEASUREMENT CYCLE
            try {
                const cycleResponse = await fetch(
                    `${API}/project/${loadedProjectId}/measurement-cycles/active`,
                    {
                        method: "GET",
                        headers: getAuthHeaders(),
                        cache: "no-store"
                    }
                );

                if (!cycleResponse.ok) {
                    throw new Error(
                        `Active Measurement Cycle request failed: ${cycleResponse.status}`
                    );
                }

                const cycleData = await cycleResponse.json();

                project.activeMeasurementCycle =
                    cycleData.active_cycle || null;

                console.log(
                    "[HOME MEASUREMENT CYCLE RESTORED]",
                    project.activeMeasurementCycle
                );

                // LOAD ACTIVE MEASUREMENT CYCLE DATA
                project.activeMeasurementCycleData = null;

                if (project.activeMeasurementCycle) {

                    const cycleDataResponse = await fetch(
                        `${API}/project/${loadedProjectId}/measurement-cycles/active/data`,
                        {
                            method: "GET",
                            headers: getAuthHeaders(),
                            cache: "no-store"
                        }
                    );

                    if (!cycleDataResponse.ok) {
                        throw new Error(
                            `Measurement Cycle Data request failed: ${cycleDataResponse.status}`
                        );
                    }

                    const cycleDataResult = await cycleDataResponse.json();

                    project.activeMeasurementCycleData =
                        cycleDataResult.cycle_data?.data || null;

                    console.log(
                        "[HOME MEASUREMENT CYCLE DATA RESTORED]",
                        project.activeMeasurementCycleData
                    );
                }

            } catch (error) {

                project.activeMeasurementCycleLoadError = true;

                console.error(
                    "[HOME MEASUREMENT CYCLE LOAD FAILED]",
                    error
                );
            }

            // RESTORE HOME WORKSPACE
            window.HomeMeasurements?.restoreWorkspace?.();
        }


        // ==================================================
        // FINAL DEBUG
        // ==================================================

        console.error(
            "🔥 PROJECT LOAD COMPLETE",
            {
                projectId:
                    currentProjectId,

                mode:
                    window.AppMode.current,

                projectType,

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
                        ?.imageData,

                rooms:
                    project
                        ?.floors
                        ?.reduce(
                            (
                                total,
                                floor
                            ) =>
                                total +
                                (
                                    floor.rooms
                                        ?.length ||
                                    0
                                ),
                            0
                        ) ||
                    0
            }
        );

        console.log(
            "🔥 LOAD BUSINESS PROJECT COMPLETE"
        );

        console.log(
            "================================="
        );

        return true;

    }
    catch (
    err
    ) {

        console.error(
            "🔥 BUSINESS PROJECT LOAD ERROR",
            err
        );

        return false;
    }
}


// =====================================================
// 🔥 CURRENT USER
// =====================================================

async function loadCurrentUser() {

    try {

        const response =
            await fetch(
                `${API}/me`,
                {
                    method: "GET",
                    headers:
                        getAuthHeaders(),
                    cache: "no-store"
                }
            );

        if (!response.ok) {

            console.warn(
                "CURRENT USER LOAD FAILED",
                response.status
            );

            return null;
        }

        const user =
            await response.json();

        console.log(
            "CURRENT USER LOADED",
            user
        );

        return user;
    }
    catch (error) {

        console.error(
            "CURRENT USER LOAD ERROR",
            error
        );

        return null;
    }
}


// =====================================================
// PROPERTY DEEPER ANALYSES API
// =====================================================

async function loadPropertyDeeperAnalyses(propertyUid) {

    if (!propertyUid) {
        throw new Error("Property UID is required.");
    }

    const response = await fetch(
        `${API}/property/${encodeURIComponent(propertyUid)}/deeper-analyses`,
        {
            method: "GET",
            headers: getAuthHeaders(),
            cache: "no-store"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || `Property Deeper Analyses request failed: ${response.status}`
        );
    }

    if (!Array.isArray(data.analyses)) {
        throw new Error("Invalid Property Deeper Analyses response.");
    }

    return data;
}

// =====================================================
// PROJECT MEASUREMENT CYCLES API
// =====================================================

async function loadProjectMeasurementCycles(projectId) {

    if (!projectId) {
        throw new Error("Project ID is required.");
    }

    const response = await fetch(
        `${API}/project/${encodeURIComponent(projectId)}/measurement-cycles`,
        {
            method: "GET",
            headers: getAuthHeaders(),
            cache: "no-store"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || `Measurement Cycles request failed: ${response.status}`
        );
    }

    if (!Array.isArray(data.cycles)) {
        throw new Error("Invalid Measurement Cycles response.");
    }

    return data;
}

// =====================================
// UPDATE EXISTING PROPERTY PROFILE
// =====================================

async function updatePropertyProfile(propertyUid, profile) {

    if (!propertyUid) {
        throw new Error("Property UID is required.");
    }

    if (!profile || typeof profile !== "object") {
        throw new Error("Property profile data is required.");
    }

    const response = await fetch(
        `${API}/property/${encodeURIComponent(propertyUid)}`,
        {
            method: "PATCH",
            headers: {
                ...getAuthHeaders(),
                "Content-Type": "application/json"
            },
            body: JSON.stringify(profile),
            cache: "no-store"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || `Property update failed: ${response.status}`
        );
    }

    if (data.status !== "ok" || !data.property) {
        throw new Error("Invalid Property update response.");
    }

    return data;
}

window.updatePropertyProfile = updatePropertyProfile;


async function loadMeasurementCycleData(projectId, cycleId) {

    if (!projectId || !cycleId) {
        throw new Error("Project ID and Measurement Cycle ID are required.");
    }

    const response = await fetch(
        `${API}/project/${encodeURIComponent(projectId)}/measurement-cycles/${encodeURIComponent(cycleId)}/data`,
        {
            method: "GET",
            headers: getAuthHeaders(),
            cache: "no-store"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || `Measurement Cycle data request failed: ${response.status}`
        );
    }

    if (data.status !== "ok" || !data.cycle_data?.data) {
        throw new Error("Invalid Measurement Cycle data response.");
    }

    return data;
}

// =====================================================
// SELECT HOME PROJECT WITHIN CURRENT PROPERTY (PHR)
// =====================================================

async function selectProjectForPHR(projectId) {

    if (!projectId) {
        console.error("PHR PROJECT SELECT: PROJECT ID MISSING");
        return false;
    }

    const currentProject =
        window.AppState?.homeProject ||
        window.AppState?.project ||
        {};

    const currentPropertyId =
        currentProject.propertyId ||
        window.AppState?.property?.id;

    if (!currentPropertyId) {
        console.error("PHR PROJECT SELECT: PROPERTY ID MISSING");
        return false;
    }

    try {

        // VERIFY PROJECT OWNERSHIP BEFORE LOADING

        const response = await fetch(
            `${API}/projects/me`,
            {
                method: "GET",
                cache: "no-store",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {
            throw new Error("Could not verify available projects.");
        }

        const data = await response.json();

        const projects =
            Array.isArray(data)
                ? data
                : data.projects || data.data || [];

        const selectedProject = projects.find(project =>
            String(project.id ?? project.project_id) ===
            String(projectId)
        );

        if (!selectedProject) {
            throw new Error("Selected project was not found.");
        }

        // VERIFY HOME WORKSPACE

        const projectData =
            selectedProject.data &&
                typeof selectedProject.data === "object"
                ? selectedProject.data
                : {};

        const nestedProject =
            projectData.project &&
                typeof projectData.project === "object"
                ? projectData.project
                : {};

        const projectType = String(
            selectedProject.type ||
            selectedProject.project_type ||
            selectedProject.projectType ||
            projectData.type ||
            projectData.project_type ||
            projectData.projectType ||
            nestedProject.type ||
            nestedProject.project_type ||
            nestedProject.projectType ||
            ""
        ).toLowerCase().trim();

        if (projectType !== "home") {
            throw new Error("Selected project is not a Home Wellness project.");
        }

        // VERIFY PROPERTY OWNERSHIP

        if (
            String(selectedProject.property_id ?? "") !==
            String(currentPropertyId)
        ) {
            throw new Error(
                "Selected project belongs to another Property."
            );
        }

        console.log("PHR PROJECT SELECT: VALIDATED", {
            projectId,
            propertyId: currentPropertyId
        });

        // LOAD THE SELECTED HOME PROJECT

        const loaded =
            await loadProject(projectId);

        if (!loaded) {
            throw new Error("Could not load selected Home Project.");
        }

        // REFRESH THE EXISTING PHR VIEW

        window.refreshPropertyHealthDashboard?.();

        // CLOSE PROJECT SELECTOR

        const popup =
            document.getElementById("openProjectPopup");

        if (popup) {
            popup.style.display = "none";
            popup.setAttribute("aria-hidden", "true");
        }

        document.body.classList.remove("project-popup-open");

        console.log("PHR PROJECT SELECT: SUCCESS", {
            projectId,
            propertyId: currentPropertyId
        });

        return true;

    } catch (error) {

        console.error(
            "PHR PROJECT SELECT FAILED:",
            error
        );

        alert(
            error.message ||
            "Could not change the current Home Project."
        );

        return false;
    }
}

// =====================================================
// 🔥 GLOBAL PROJECT API
// =====================================================

window.createProject =
    createProject;

window.saveProject =
    saveProject;

window.loadProject =
    loadProject;

window.loadPropertyDeeperAnalyses =
    loadPropertyDeeperAnalyses;

window.loadProjectMeasurementCycles =
    loadProjectMeasurementCycles;

window.loadMeasurementCycleData = loadMeasurementCycleData;

window.loadProjectList =
    loadProjectList;

window.selectProjectForPHR =
    selectProjectForPHR;

window.openProject =
    openProject;

window.openProjectMenu =
    openProjectMenu;

window.closeProjectMenu =
    closeProjectMenu;

window.loadCurrentUser =
    loadCurrentUser;


console.error(
    "🔥🔥🔥 API.JS EXECUTION END"
);

window.loadProject =
    loadProject;

console.error(
    "🔥 LOAD PROJECT EXPORTED",
    typeof window.loadProject
);


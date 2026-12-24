/* =========================================================
   HOME WELLNESS — EMF MEASUREMENTS
   Isolated from Business Survey measurement workflow.
   ========================================================= */

(function () {
    "use strict";

    const HOME_MODE = "home";


    function getHomeMeasurementFloors() {
        const project = window.AppState?.project;

        if (!project || !Array.isArray(project.floors)) {
            return [];
        }

        const cycleData = project.activeMeasurementCycleData;
        const cycleFloors = cycleData?.floors;

        // No active cycle snapshot: use original Property floors.
        if (
            !project.activeMeasurementCycle ||
            !cycleFloors ||
            typeof cycleFloors !== "object"
        ) {
            return project.floors;
        }

        return project.floors.map(baseFloor => {
            const cycleFloor = cycleFloors[String(baseFloor.id)];

            if (!cycleFloor) {
                return baseFloor;
            }

            // Property zones define the current zone structure.
            // Cycle snapshot preserves existing measurement results.
            const cycleZones = Array.isArray(cycleFloor.zones)
                ? cycleFloor.zones
                : [];

            const zones = (baseFloor.zones || []).map(baseZone => {
                const existingCycleZone = cycleZones.find(
                    zone => zone.id === baseZone.id
                );

                const lifestyleType =
                    baseZone.zoneType || baseZone.type;

                if (
                    ![
                        "sleep",
                        "rest",
                        "relax",
                        "work",
                        "child",
                        "bed",
                        "work_area",
                        "child_area"
                    ].includes(lifestyleType)
                ) {
                    return { ...baseZone };
                }

                const generatedPoints =
                    generateLifestyleMeasurementPoints(baseZone, baseFloor);

                const previousPoints =
                    existingCycleZone?.measurementPoints || [];

                const measurementPoints = generatedPoints.map(point => {
                    const previousPoint = previousPoints.find(
                        item => item.id === point.id
                    );

                    if (!previousPoint) {
                        return point;
                    }

                    return {
                        ...point,
                        ...previousPoint,
                        x: point.x,
                        y: point.y
                    };
                });

                return {
                    ...(existingCycleZone || {}),
                    ...baseZone,
                    measurementPoints
                };
            });

            // Preserve the same cycle-floor object between calls.
            cycleFloor.image = baseFloor.image;
            cycleFloor.zones = zones;

            return cycleFloor;
        });
    }

    window.getHomeMeasurementFloors = getHomeMeasurementFloors;

    function getHomeFloor() {
        if (window.AppMode?.current !== HOME_MODE) return null;

        const project = window.AppState?.project;
        if (!project) return null;

        const index = Number.isInteger(project.currentFloorIndex)
            ? project.currentFloorIndex
            : 0;

        return getHomeMeasurementFloors()[index] || null;
    }


    function getHomeRooms() {
        return getHomeFloor()?.rooms || [];
    }

    function getRoomGridStats(room) {
        const points = Array.isArray(room?.grid) ? room.grid : [];
        const measured = points.filter(point => point?.measured === true).length;

        return {
            total: points.length,
            measured,
            remaining: Math.max(0, points.length - measured)
        };
    }


    function openRoom(room) {
        if (window.AppMode?.current !== HOME_MODE) return;

        if (!room || !Array.isArray(room.polygon) || room.polygon.length < 3) {
            alert("The selected room has no valid floor-plan boundary.");
            return;
        }

        const floor = getHomeFloor();
        if (!floor) return;

        if (!Array.isArray(room.grid)) {
            room.grid = [];
        }

        window.HomeMeasurements.activeRoom = room;

        console.log("[HOME MEASUREMENTS] Room selected", {
            room: room.name || room.code || room.id,
            floor: floor.name,
            polygon: room.polygon,
            existingGridPoints: room.grid.length
        });

        // Switch the Guided Measurement page to the selected room.
        const content = document.getElementById("homeMeasurementsPageContent");
        if (!content) {
            console.error("[HOME MEASUREMENTS] Page content container not found.");
            return;
        }

        content.innerHTML = `
        <div class="home-measurement-room-view">
            <button
                type="button"
                id="homeMeasurementBackToRooms"
                class="secondary-btn">
                ← Back to rooms
            </button>

            <h2>${escapeHtml(room.name || room.code || "Selected room")}</h2>

            <p>
                Review your selected room before starting the measurements.
            </p>

            <div
                id="homeMeasurementFloorPlan"
                style="
                    position: relative;
                    width: 100%;
                    min-height: 280px;
                    background: #ffffff;
                    border: 1px solid #d9e0e8;
                    border-radius: 12px;
                    overflow: hidden;
                ">
                <p style="padding: 20px; color: #64748b;">
                    Preparing floor plan…
                </p>
            </div>

            <div style="margin-top: 20px;">
                <h3>Measurement points</h3>
                <p>
                    The next step is to prepare the measurement points
                    for this room.
                </p>
                <p id="homeMeasurementRoomStatus" role="status"></p>
            </div>
        </div>
    `;

        content.querySelector("#homeMeasurementBackToRooms")
            ?.addEventListener("click", () => showPage("guided"));

        // Diagnostic only: verify the selected room and plan are available.
        const plan = content.querySelector("#homeMeasurementFloorPlan");

        if (floor.image) {
            console.log(
                "[HOME MEASUREMENTS] Floor image available for room view",
                {
                    floor: floor.name,
                    imageType: typeof floor.image,
                    room: room.name || room.code
                }
            );

            plan.innerHTML = `
            <p style="padding: 20px; color: #64748b;">
                Floor plan is available. Plan rendering will be connected
                in the next step.
            </p>
        `;
        } else {
            plan.innerHTML = `
            <p style="padding: 20px; color: #b45309;">
                No floor plan image is available for this floor.
            </p>
        `;
        }

        console.log("[HOME MEASUREMENTS] Room view opened", {
            room: room.name || room.code || room.id,
            floor: floor.name,
            canvasAvailable: !!window.canvas,
            roomPolygonPoints: room.polygon.length
        });
    }


    function openLifestyleArea(zone) {
        if (window.AppMode?.current !== HOME_MODE) return;

        if (!zone || !Number.isFinite(Number(zone.x)) ||
            !Number.isFinite(Number(zone.y))) {
            console.warn("[HOME MEASUREMENTS] Invalid Lifestyle Area.");
            return;
        }

        const floor = getHomeFloor();

        if (!floor?.image) {
            console.error("[HOME MEASUREMENTS] Floor plan image unavailable.");
            return;
        }

        // ================================
        // WORKFLOW MODE
        // ================================

        const workflowType =
            window.AppState?.project?.homeWorkflow?.type ||
            "not_selected";

        // Simple Report does not generate
        // or modify measurement points.
        if (workflowType === "simple_report") {

            window.HomeMeasurements.activeLifestyleArea = zone;

            console.log(
                "[HOME MEASUREMENTS] Simple Report mode – measurement points skipped.",
                { zoneId: zone.id }
            );

        } else {

            // Guided Measurement keeps the existing
            // measurement point synchronization logic.

            const generatedPoints =
                generateLifestyleMeasurementPoints(zone, floor);

            if (!generatedPoints.length) {
                console.warn(
                    "[HOME MEASUREMENTS] No measurement points generated."
                );
                return;
            }

            const existingPoints = Array.isArray(zone.measurementPoints)
                ? zone.measurementPoints
                : [];

            const existingPointsById = new Map(
                existingPoints.map(point => [point.id, point])
            );

            const measurementPoints = generatedPoints.map(generated => {
                const existing = existingPointsById.get(generated.id);

                const samePosition =
                    existing &&
                    Math.abs(Number(existing.x) - generated.x) < 0.01 &&
                    Math.abs(Number(existing.y) - generated.y) < 0.01;

                if (samePosition) {
                    return {
                        ...generated,
                        ...existing,
                        x: generated.x,
                        y: generated.y,
                        zoneId: zone.id
                    };
                }

                return {
                    ...generated,
                    status: "pending",
                    measured: false,
                    readings: {}
                };
            });

            zone.measurementPoints = measurementPoints;

            saveHomeProject();

            console.log("[HOME MEASUREMENTS] Measurement points synchronized", {
                zoneId: zone.id,
                pointCount: measurementPoints.length,
                previousPointCount: existingPoints.length
            });

        }

        console.log("[HOME MEASUREMENTS] Measurement points synchronized", {
            zoneId: zone.id,
            pointCount: measurementPoints.length,
            previousPointCount: existingPoints.length
        });

        const widthM = Number(zone.measurementZoneDimensions?.width);
        const depthM = Number(zone.measurementZoneDimensions?.depth);
        const scale = Number(floor.currentScale);

        if (!widthM || !depthM || !scale) {
            console.warn("[HOME MEASUREMENTS] Invalid measurement area dimensions.");
            return;
        }

        const widthPx = widthM / scale;
        const depthPx = depthM / scale;

        const corners = [
            { x: zone.x - widthPx / 2, y: zone.y - depthPx / 2 },
            { x: zone.x + widthPx / 2, y: zone.y - depthPx / 2 },
            { x: zone.x + widthPx / 2, y: zone.y + depthPx / 2 },
            { x: zone.x - widthPx / 2, y: zone.y + depthPx / 2 }
        ];

        const content =
            document.getElementById("homeMeasurementsPageContent");

        if (!content) return;

        const viewport = window.EMFViewport;

        if (!viewport || typeof viewport.worldPoint !== "function") {
            console.error("[HOME MEASUREMENTS] Viewport transform unavailable.");
            return;
        }

        const image = floor.image;
        const canvas = document.getElementById("canvas");

        const viewWidth = canvas?.width || viewport.drawWidth;
        const viewHeight = canvas?.height || viewport.drawHeight;

        const screenCorners = corners.map(point =>
            viewport.worldPoint(point)
        );

        const polygonPoints = screenCorners
            .map(point => `${point.x},${point.y}`)
            .join(" ");

        const zoneName =
            zone.lifestylePresetLabel ||
            zone.name ||
            "Lifestyle Area";

        window.HomeMeasurements.activeLifestyleArea = zone;

        content.innerHTML = `
        <section class="home-measurements-placeholder">

            <button
                type="button"
                id="homeMeasurementBackToAreas"
                class="secondary-btn">
                ← Back to Guided Measurement
            </button>

            <h2>${escapeHtml(zoneName)}</h2>

            <p>
                Review the measurement area and suggested
                measurement points.
            </p>

            <div style="width:100%; overflow:auto;">
                <svg
                    id="homeMeasurementLifestylePlan"
                    viewBox="0 0 ${viewWidth} ${viewHeight}"
                    role="img"
                    aria-label="Floor plan and Lifestyle Area measurement points"
                    style="
                        display:block;
                        width:100%;
                        max-height:65vh;
                        background:#f8fafc;
                        border:1px solid #d9e0e8;
                        border-radius:8px;
                    "
                >
                    <image
                        href="${image.src}"
                        x="${viewport.offsetX}"
                        y="${viewport.offsetY}"
                        width="${viewport.drawWidth}"
                        height="${viewport.drawHeight}"
                        preserveAspectRatio="none"
                    />

                    <polygon
                        points="${polygonPoints}"
                        fill="rgba(37,99,235,0.15)"
                        stroke="#2563eb"
                        stroke-width="3"
                        stroke-linejoin="round"
                    />

                   ${measurementPoints.map((point, index) => {
            const screenPoint = viewport.worldPoint(point);

            const pointColor =
                point.status === "measured"
                    ? "#06b6d4"
                    : point.status === "partial"
                        ? "#8b5cf6"
                        : "#94a3b8";

            const pointFill =
                point.status === "measured"
                    ? "#06b6d4"
                    : point.status === "partial"
                        ? "#8b5cf6"
                        : "#ffffff";

            const textColor =
                point.status === "pending"
                    ? "#64748b"
                    : "#ffffff";

            return `
        <g
            class="home-measurement-point"
            data-point-id="${point.id}"
        >
            <circle
                cx="${screenPoint.x}"
                cy="${screenPoint.y}"
                r="14"
                fill="${pointFill}"
                stroke="${pointColor}"
                stroke-width="3"
            />
            <text
                x="${screenPoint.x}"
                y="${screenPoint.y}"
                text-anchor="middle"
                dominant-baseline="central"
                font-size="13"
                font-weight="700"
                fill="${textColor}"
            >${index + 1}</text>
        </g>
    `;
        }).join("")}
                </svg>
            </div>

            <h3>Measurement points: ${measurementPoints.length}</h3>

            <p>
                Suggested measurement positions are displayed
                inside the Lifestyle Area.
            </p>

        </section>
    `;

    }


    function getOrderedGuidedPoints(zones) {
        console.log("[ORDER HELPER CALLED]", zones);

        return (zones || []).flatMap(currentZone => {
            const points = [
                ...(currentZone.measurementPoints || [])
            ];

            console.log("[BED POINTS BEFORE SORT]", {
                zoneId: currentZone.id,
                preset: currentZone.lifestylePreset,
                presetKey: currentZone.lifestylePresetKey,
                dimensions: currentZone.measurementZoneDimensions,
                points: points.map(point => ({
                    id: point.id,
                    x: point.x,
                    y: point.y
                }))
            });

            const presetKey =
                currentZone.lifestylePreset ||
                currentZone.lifestylePresetKey;

            console.log("[PRESET SORT CHECK]", {
                presetKey,
                zoneX: currentZone.x,
                willSort: presetKey === "double" || presetKey === "king"
            });

            if (presetKey === "double" || presetKey === "king") {
                points.sort((a, b) => {
                    const centerY = Math.max(...points.map(point => point.y));

                    const getRank = point => {
                        if (Math.abs(point.y - centerY) < 0.01) {
                            return 0; // Centre
                        }

                        return point.x < currentZone.x ? 1 : 2;
                    };

                    return getRank(a) - getRank(b);
                });
            }

            if (presetKey === "double" || presetKey === "king") {
                console.log("[BED POINTS AFTER SORT]", {
                    preset: presetKey,
                    orderedPoints: points.map(point => ({
                        id: point.id,
                        x: point.x,
                        y: point.y
                    }))
                });
            }

            return points.map(point => ({
                zone: currentZone,
                point
            }));
        });
    }

    function openGuidedLifestyleArea(zone, requestedPointId = null) {

        console.log("[OPEN GUIDED AREA CALLED]", zone?.name, zone?.lifestylePreset);

        if (window.AppMode?.current !== HOME_MODE) return;
        if (window.homeMeasureMonthlyActive !== true) {
            console.log("[GUIDED] Subscription required.");
            return;
        }
        if (!zone) return;

        const floor = getHomeFloor();

        if (!floor?.image) {
            console.error("[GUIDED] Floor plan unavailable.");
            return;
        }

        // Always use the current zone object from the active Measurement Cycle.
        const currentZone = floor.zones?.find(
            item => item.id === zone.id
        );

        if (!currentZone) {
            console.error("[GUIDED] Current Lifestyle Area not found.", {
                zoneId: zone.id
            });
            return;
        }

        zone = currentZone;

        // Use existing points only. Never regenerate them here.
        const orderedZonePoints = getOrderedGuidedPoints([zone]);

        const measurementPoints = orderedZonePoints.map(item => item.point);

        if (!measurementPoints.length) {
            console.warn("[GUIDED] No existing measurement points.", {
                zoneId: zone.id
            });
            return;
        }

        const content =
            document.getElementById("homeGuidedRightPanelContent");

        if (!content) return;

        const viewport = window.EMFViewport;

        if (!viewport || typeof viewport.worldPoint !== "function") {
            console.error("[GUIDED] Viewport unavailable.");
            return;
        }

        const widthM = Number(zone.measurementZoneDimensions?.width);
        const depthM = Number(zone.measurementZoneDimensions?.depth);
        const scale = Number(floor.currentScale);

        if (!widthM || !depthM || !scale) return;

        const widthPx = widthM / scale;
        const depthPx = depthM / scale;

        const corners = [
            { x: zone.x - widthPx / 2, y: zone.y - depthPx / 2 },
            { x: zone.x + widthPx / 2, y: zone.y - depthPx / 2 },
            { x: zone.x + widthPx / 2, y: zone.y + depthPx / 2 },
            { x: zone.x - widthPx / 2, y: zone.y + depthPx / 2 }
        ];

        const screenCorners = corners.map(point =>
            viewport.worldPoint(point)
        );

        const polygonPoints = screenCorners
            .map(point => `${point.x},${point.y}`)
            .join(" ");

        const canvas = document.getElementById("canvas");
        const viewWidth = canvas?.width || viewport.drawWidth;
        const viewHeight = canvas?.height || viewport.drawHeight;

        const cropPadding = 35;

        const minX = Math.min(...screenCorners.map(p => p.x));
        const maxX = Math.max(...screenCorners.map(p => p.x));
        const minY = Math.min(...screenCorners.map(p => p.y));
        const maxY = Math.max(...screenCorners.map(p => p.y));

        const cropX = Math.max(0, minX - cropPadding);
        const cropY = Math.max(0, minY - cropPadding);

        const cropWidth = Math.min(
            viewWidth - cropX,
            maxX - minX + cropPadding * 2
        );

        const cropHeight = Math.min(
            viewHeight - cropY,
            maxY - minY + cropPadding * 2
        );


        const zoneName =
            zone.lifestylePresetLabel ||
            zone.name ||
            "Lifestyle Area";

        window.HomeMeasurements.activeLifestyleArea = zone;
        window.requestRender?.();

        const requestedIndex = requestedPointId
            ? measurementPoints.findIndex(
                point => point.id === requestedPointId
            )
            : -1;

        const firstPendingIndex = measurementPoints.findIndex(
            point => point.status !== "measured"
        );

        const activePointIndex = requestedIndex >= 0
            ? requestedIndex
            : firstPendingIndex >= 0
                ? firstPendingIndex
                : 0;

        const activePoint = measurementPoints[activePointIndex];

        const allGuidedPoints = getOrderedGuidedPoints(floor.zones);

        const globalActivePointIndex = allGuidedPoints.findIndex(
            item =>
                item.zone.id === zone.id &&
                item.point.id === activePoint.id
        );

        const isDoubleKing =
            ["double", "king"].includes(
                zone.lifestylePreset || zone.lifestylePresetKey
            );


        const globalPointNumber = globalActivePointIndex + 1;
        const globalTotalPoints = allGuidedPoints.length;

        // Double / King: identify point by its actual position.
        let pointInfo = null;

        if (isDoubleKing) {
            const centerY = Math.max(
                ...measurementPoints.map(point => Number(point.y))
            );

            if (Math.abs(Number(activePoint.y) - centerY) < 0.01) {
                pointInfo = {
                    label: "Centre",
                    description:
                        "Measure in the centre of the bed, below the pillow area."
                };
            } else if (Number(activePoint.x) < Number(zone.x)) {
                pointInfo = {
                    label: "Left side",
                    description:
                        "Measure on the left pillow, close to the left edge of the bed."
                };
            } else {
                pointInfo = {
                    label: "Right side",
                    description:
                        "Measure on the right pillow, close to the right edge of the bed."
                };
            }
        }

        const displayedPointNumber = isDoubleKing
            ? activePointIndex + 1
            : globalPointNumber;

        const displayedTotalPoints = isDoubleKing
            ? measurementPoints.length
            : globalTotalPoints;

        window.HomeMeasurements.guidedMeasurementState = {
            zoneId: zone.id,
            activePointId: activePoint.id,
            activePointIndex: activePointIndex >= 0 ? activePointIndex : 0
        };

        const profileTypes =
            window.AppState?.project
                ?.homeMeasurementProfile?.measurementTypes || [];

        const allowedTypes = ["rf", "electric", "magnetic"];

        const selectedTypes = allowedTypes.filter(
            type => profileTypes.includes(type)
        );

        const measurementFields = {
            rf: {
                label: "RF – Wireless Radiation",
                unit: "µW/m²",
                icon: "⌁"
            },
            electric: {
                label: "Electric Fields",
                unit: "V/m",
                icon: "⚡"
            },
            magnetic: {
                label: "Magnetic Fields",
                unit: "nT",
                icon: "🧲"
            }
        };

        content.innerHTML = `
        <section class="home-measurements-placeholder">

            <button type="button" id="homeGuidedBackToAreas">
                ← Back to Lifestyle Areas
            </button>

           <h2>${escapeHtml(zoneName)}</h2>

<div style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin:12px 0;
">
    <strong>
        Point ${displayedPointNumber} of ${displayedTotalPoints}
    </strong>

    <span style="
        padding:5px 10px;
        border-radius:20px;
        background:#eff6ff;
        color:#2563eb;
        font-size:12px;
        font-weight:700;
    ">
        ${activePoint.status === "measured" ? "Measured" : "In progress"}
    </span>
</div>

<p style="margin:8px 0 12px;color:#64748b;font-size:12px;">
    Take a measurement at the highlighted point.

</p>

<div style="
    display:grid;
    grid-template-columns:minmax(0, 1.35fr) minmax(0, 0.85fr);
    gap:8px;
    align-items:stretch;
    margin-top:10px;
">
    

            <div style="width:100%; overflow:auto;">
                <svg
                    viewBox="${cropX} ${cropY} ${cropWidth} ${cropHeight}"
                    style="width:100%; max-height:${isDoubleKing ? "32vh" : "55vh"}; background:#f8fafc;"
                >
                    <image
                        href="${floor.image.src}"
                        x="${viewport.offsetX}"
                        y="${viewport.offsetY}"
                        width="${viewport.drawWidth}"
                        height="${viewport.drawHeight}"
                        preserveAspectRatio="none"
                    />

                    <polygon
                        points="${polygonPoints}"
                        fill="rgba(37,99,235,0.15)"
                        stroke="#2563eb"
                        stroke-width="3"
                    />

                    ${measurementPoints.map((point, index) => {
            const p = viewport.worldPoint(point);

            return `
                            <g
                                data-guided-point-id="${point.id}"
                                style="cursor:pointer"
                            >
                               <circle
    cx="${p.x}"
    cy="${p.y}"
    r="${point.id === activePoint.id ? 19 : 15}"
    fill="${point.status === 'measured' || point.measured === true
                    ? '#06b6d4'
                    : point.status === 'partial'
                        ? '#8b5cf6'
                        : '#ffffff'
                }"
    stroke="${point.id === activePoint.id ? '#f59e0b' : '#2563eb'}"
    stroke-width="${point.id === activePoint.id ? 5 : 3}"
/>
                                <text
                                    x="${p.x}"
                                    y="${p.y}"
                                    text-anchor="middle"
                                    dominant-baseline="central"
                                    font-size="13"
                                    font-weight="700"
                                    fill="#1f2937"
                                >${allGuidedPoints.findIndex(
                    item => item.zone.id === zone.id && item.point.id === point.id
                ) + 1}</text>
                            </g>
                        `;
        }).join("")}
                </svg>
            </div>

            
    ${isDoubleKing && pointInfo ? `
        <div style="
            display:flex;
            align-items:center;
            padding:10px;
            background:#f8fafc;
            border:1px solid #e2e8f0;
            border-radius:10px;
            min-width:0;
        ">
            <div>
                <div style="
                    font-size:14px;
                    font-weight:700;
                    color:#1e293b;
                    margin-bottom:6px;
                ">
                    ${pointInfo.label}
                </div>

                <div style="
                    font-size:11px;
                    line-height:1.5;
                    color:#475569;
                ">
                    ${pointInfo.description}
                </div>
            </div>
        </div>
    ` : ""}

    </div>

            ${isDoubleKing ? `
    <div style="
        margin-top:12px;
        padding:10px 12px;
        background:#f8fafc;
        border:1px solid #e2e8f0;
        border-radius:10px;
        display:flex;
        flex-direction:column;
        gap:9px;
    ">
        <div style="display:flex;gap:9px;align-items:flex-start;">
            <span style="font-weight:700;color:#2563eb;">1.</span>
            <div>
                <div style="font-size:12px;font-weight:700;color:#1e293b;">Place the EMF meter</div>
                <div style="font-size:11px;color:#64748b;">Place the meter at the indicated spot.</div>
            </div>
        </div>

        <div style="display:flex;gap:9px;align-items:flex-start;">
            <span style="font-weight:700;color:#2563eb;">2.</span>
            <div>
                <div style="font-size:12px;font-weight:700;color:#1e293b;">Keep the meter still</div>
                <div style="font-size:11px;color:#64748b;">Wait 20–30 seconds for a stable reading.</div>
            </div>
        </div>

        <div style="display:flex;gap:9px;align-items:flex-start;">
            <span style="font-weight:700;color:#2563eb;">3.</span>
            <div>
                <div style="font-size:12px;font-weight:700;color:#1e293b;">Record the reading</div>
                <div style="font-size:11px;color:#64748b;">Enter the measured values below.</div>
            </div>
        </div>
    </div>
` : ""}

            <div style="
   display:flex;
flex-direction:column;
gap:3px;
margin-top:8px;
">
    ${selectedTypes.map(type => {
            const field = measurementFields[type];
            const value = activePoint.readings?.[type] ?? "";

            return `
            <label style="
                display:flex;
                align-items:center;
                gap:10px;
                padding:12px;
                border:1px solid #dbe3ef;
                border-radius:10px;
                background:#ffffff;
            ">
                <span style="font-size:19px;">
                    ${field.icon}
                </span>

                <span style="
                    flex:1;
                    font-size:13px;
                    font-weight:700;
                ">
                    ${field.label}
                </span>

                <input
                    type="number"
                    min="0"
                    step="any"
                    inputmode="decimal"
                    data-guided-reading="${type}"
                    value="${escapeHtml(value)}"
                    placeholder="Enter value"
                    style="
                        width:105px;
                        padding:9px 7px;
                        border:1px solid #cbd5e1;
                        border-radius:7px;
                        font-size:14px;
                        box-sizing:border-box;
                    "
                >

                <span style="
                    width:48px;
                    color:#64748b;
                    font-size:11px;
                ">
                    ${field.unit}
                </span>
            </label>
        `;
        }).join("")}
</div>

<div style="
    margin-top:12px;
    font-size:12px;
    color:#64748b;
">
    Measurement Point ${activePointIndex + 1}
</div>

<div style="
    display:flex;
    gap:10px;
    margin-top:18px;
">
    <button
        type="button"
        id="homeGuidedSkipPoint"
        style="
            flex:1;
            padding:12px;
            border:1px solid #cbd5e1;
            border-radius:9px;
            background:#ffffff;
            color:#334155;
            font-weight:700;
            cursor:pointer;
        "
    >
        Skip for now
    </button>

    <button
        type="button"
        id="homeGuidedSaveNext"
        style="
            flex:1.5;
            padding:12px;
            border:0;
            border-radius:9px;
            background:#2563eb;
            color:#ffffff;
            font-weight:700;
            cursor:pointer;
        "
    >
        Save & Next Point →
    </button>
</div>
        </section>
    `;

        content.querySelector("#homeGuidedBackToAreas")
            ?.addEventListener("click", () => showPage("guided"));

        content.querySelector("#homeGuidedSkipPoint")
            ?.addEventListener("click", () => {
                const allPoints = getOrderedGuidedPoints(floor.zones);

                const currentIndex = allPoints.findIndex(
                    item =>
                        item.zone.id === zone.id &&
                        item.point.id === activePoint.id
                );

                const nextItem = allPoints[currentIndex + 1];

                console.log("[GUIDED NAVIGATION]", {
                    currentZone: zone.id,
                    currentPoint: activePoint.id,
                    currentIndex,
                    nextZone: nextItem?.zone.id,
                    nextPoint: nextItem?.point.id,
                    totalPoints: allPoints.length
                });
                if (!nextItem) {
                    showPage("guided");
                    return;
                }

                openGuidedLifestyleArea(
                    nextItem.zone,
                    nextItem.point.id
                );
            });

        content.querySelector("#homeGuidedSaveNext")
            ?.addEventListener("click", async () => {
                const newReadings = { ...(activePoint.readings || {}) };
                let enteredCount = 0;

                for (const type of selectedTypes) {
                    const input = content.querySelector(
                        `[data-guided-reading="${type}"]`
                    );

                    const rawValue = input?.value.trim() ?? "";

                    if (rawValue === "") {
                        newReadings[type] = null;
                        continue;
                    }

                    const value = Number(rawValue);

                    if (!Number.isFinite(value) || value < 0) {
                        input?.focus();
                        alert("Please enter a valid non-negative reading.");
                        return;
                    }

                    newReadings[type] = value;
                    enteredCount++;
                }

                // Resolve the latest objects from the active Measurement Cycle.
                const latestFloor = getHomeFloor();

                const latestZone = latestFloor?.zones?.find(
                    item => item.id === zone.id
                );

                const latestPoint = latestZone?.measurementPoints?.find(
                    item => item.id === activePoint.id
                );

                if (!latestZone || !latestPoint) {
                    console.error("[GUIDED] Current measurement point not found.", {
                        zoneId: zone.id,
                        pointId: activePoint.id
                    });
                    return;
                }

                latestPoint.readings = newReadings;
                latestPoint.measured =
                    enteredCount === selectedTypes.length;

                latestPoint.status =
                    enteredCount === 0
                        ? "pending"
                        : enteredCount === selectedTypes.length
                            ? "measured"
                            : "partial";

                if (latestPoint.measured) {
                    latestZone.measurementLocked = true;
                }

                await saveHomeProject();
                await saveActiveMeasurementCycleData();

                console.log("[GUIDED SAVE DIAGNOSTIC]", {
                    entered: activePoint.readings,
                    cycle: getHomeFloor()
                        ?.zones?.find(z => z.id === zone.id)
                        ?.measurementPoints?.find(p => p.id === activePoint.id)
                        ?.readings
                });

                window.renderFrame?.();

                console.log("[GUIDED] Measurement saved", {
                    zoneId: zone.id,
                    pointId: activePoint.id,
                    readings: activePoint.readings,
                    status: activePoint.status
                });

                const allPoints = getOrderedGuidedPoints(floor.zones);

                const currentIndex = allPoints.findIndex(
                    item =>
                        item.zone.id === zone.id &&
                        item.point.id === activePoint.id
                );

                const nextItem = allPoints[currentIndex + 1];
                if (!nextItem) {
                    const allMeasurementsComplete =
                        allPoints.length > 0 &&
                        allPoints.every(
                            item => item.point.status === "measured"
                        );

                    const measurementState =
                        window.AppState?.project?.homeMeasurementState || {};

                    if (
                        allMeasurementsComplete &&
                        !measurementState.initialMeasurementCompleted
                    ) {
                        window.AppState.project.homeMeasurementState = {
                            ...measurementState,
                            initialMeasurementCompleted: true,
                            status: "completed"
                        };

                        saveHomeProject();
                        showPage("completed");
                    } else {
                        showPage("guided");
                    }

                    return;
                }

                openGuidedLifestyleArea(
                    nextItem.zone,
                    nextItem.point.id
                );
            });

        console.log("[GUIDED] Lifestyle Area opened", {
            zoneId: zone.id,
            pointCount: measurementPoints.length
        });
    }


    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }


    function renderHomeDeeperReport(reportData) {
        const container = document.getElementById(
            "homeDeeperReportContent"
        );

        if (!container) return;

        const analysis = reportData?.analysis;
        const sections = analysis?.sections;

        if (!analysis || !sections) {
            container.innerHTML =
                "<p>Report data is unavailable.</p>";
            return;
        }

        const sectionDefinitions = [
            {
                key: "assessment_overview",
                title: "1. Assessment Overview"
            },
            {
                key: "measurement_summary",
                title: "2. Measurement Summary"
            },
            {
                key: "lifestyle_area_analysis",
                title: "3. Lifestyle Area Analysis"
            },
            {
                key: "exposure_context",
                title: "4. Exposure & Context"
            },
            {
                key: "risk_confidence",
                title: "5. Risk & Confidence"
            },
            {
                key: "prioritised_recommendations",
                title: "6. Prioritised Recommendations"
            },
            {
                key: "assessment_limitations",
                title: "7. Assessment Limitations"
            }
        ];

        function formatLabel(value) {
            return String(value)
                .replace(/_/g, " ")
                .replace(/\b\w/g, char => char.toUpperCase());
        }

        function renderValue(value) {
            if (value === null || value === undefined) {
                return `<span style="color:#94a3b8;">Not available</span>`;
            }

            if (typeof value === "boolean") {
                return value ? "Yes" : "No";
            }

            if (Array.isArray(value)) {
                if (!value.length) {
                    return `<span style="color:#94a3b8;">None</span>`;
                }

                return `
                    <ul style="margin:8px 0;padding-left:22px;">
                        ${value.map(item => `
                            <li style="margin-bottom:8px;">
                                ${renderValue(item)}
                            </li>
                        `).join("")}
                    </ul>
                `;
            }

            if (typeof value === "object") {
                return `
                    <div style="display:grid;gap:10px;">
                        ${Object.entries(value).map(([key, item]) => `
                            <div>
                                <div style="
                                    font-size:12px;
                                    font-weight:700;
                                    color:#64748b;
                                    margin-bottom:3px;
                                ">
                                    ${escapeHtml(formatLabel(key))}
                                </div>

                                <div style="color:#1e293b;">
                                    ${renderValue(item)}
                                </div>
                            </div>
                        `).join("")}
                    </div>
                `;
            }

            return escapeHtml(value);
        }

        container.innerHTML = `
            <div style="
                display:grid;
                gap:20px;
            ">

                            <div style="
                    background:white;
                    border:1px solid #e2e8f0;
                    border-radius:14px;
                    padding:28px;
                ">
                    <div style="
                        font-size:12px;
                        font-weight:700;
                        letter-spacing:1px;
                        color:#0d9488;
                        text-transform:uppercase;
                        margin-bottom:10px;
                    ">
                        EMF INSIGHT · DEEPER UNDERSTANDING
                    </div>

                    <h1 style="
                        font-size:28px;
                        font-weight:750;
                        color:#0f172a;
                        margin:0 0 10px;
                    ">
                        ${reportData.credit_used === "home_deeper_repeat"
                ? "Follow-up Analysis"
                : "Initial Analysis"}
                        · Measurement Cycle ${Number(reportData.measurement_cycle_number || 1)}
                    </h1>

                    <div style="
                        font-size:13px;
                        color:#64748b;
                        display:flex;
                        flex-wrap:wrap;
                        gap:8px 20px;
                    ">
                        <span>Analysis #${Number(reportData.analysis_id || 0)}</span>
                        <span>Coverage: ${Number(reportData.coverage_percent ?? 0)}%</span>
                        <span>
                            ${reportData.created_at
                ? new Date(reportData.created_at).toLocaleDateString()
                : "Date unavailable"}
                        </span>
                    </div>

                    <p style="
                        color:#475569;
                        line-height:1.6;
                        margin:18px 0 0;
                    ">
                        Your measurement-based analysis and personalised recommendations.
                    </p>
                </div>

                ${sectionDefinitions.map(section => {
                    const sectionData = sections[section.key];

                    if (
                        sectionData === undefined ||
                        sectionData === null
                    ) {
                        return "";
                    }

                    return `
                        <section style="
                            background:white;
                            border:1px solid #e2e8f0;
                            border-radius:12px;
                            padding:22px;
                        ">

                            <h3 style="
                                font-size:18px;
                                font-weight:700;
                                color:#0f172a;
                                margin:0 0 18px;
                            ">
                                ${section.title}
                            </h3>

                            <div style="
                                display:grid;
                                gap:14px;
                                color:#334155;
                                line-height:1.6;
                            ">
                                ${renderValue(sectionData)}
                            </div>

                        </section>
                    `;
                }).join("")}

                <div style="
                    display:flex;
                    justify-content:space-between;
                    align-items:center;
                    gap:12px;
                    flex-wrap:wrap;
                    padding:20px 0;
                ">
                    <button
                        type="button"
                        id="homeDeeperReportHistoryBack"
                        style="
                            padding:12px 18px;
                            border:1px solid #cbd5e1;
                            border-radius:8px;
                            background:white;
                            cursor:pointer;
                            font-weight:600;
                        "
                    >
                        ← Back to Analysis History
                    </button>

                    <button
                        type="button"
                        id="homeDeeperReportGeneratePDF"
                        style="
                            padding:12px 20px;
                            border:none;
                            border-radius:8px;
                            background:#0d9488;
                            color:white;
                            cursor:pointer;
                            font-weight:700;
                        "
                    >
                        Generate PDF
                    </button>
                </div>

            </div>
        `;
    }



    function showPage(page) {
        const workspace = document.getElementById("homeMeasurementsWorkspace");
        if (!workspace) return;

        const pages = {
            overview: {
                title: "Measure Your Home",
                subtitle: "Your guided path from setup to real EMF readings."
            },
            method: {
                title: "Choose Measurement Mode",
                subtitle: "Select how you want to complete your home measurements."
            },
            profile: {
                title: "Measurement Profile",
                subtitle: "Choose which EMF types you want to measure in your home."
            },
            guided: {
                title: "Guided Measurement",
                subtitle: "Follow each instruction and enter readings from your meter."
            },
            completed: {
                title: "Measurement Completed",
                subtitle: "All Lifestyle Areas have been successfully measured."
            },
            results: {
                title: "Measurement Results",
                subtitle: "Review your saved readings and measurement progress."
            },
            propertyInsights: {
                title: "Property Insights",
                subtitle: "Understand your property's EMF environment and Lifestyle Area exposure."
            },
            historicalCycle: {
                title: "Measurement Cycle History",
                subtitle: "Read-only view of a previous Measurement Cycle."
            },
            deeperUnderstanding: {
                title: "Deeper Understanding",
                subtitle: "Your purchased analysis, report history and repeat analysis options."
            },
            report: {
                title: "Property Health Report",
                subtitle: "Unlock a detailed analysis and personalised recommendations."
            },
            deeperReport: {
                title: "Deeper Understanding Report",
                subtitle: "Your saved measurement-based analysis and personalised recommendations."
            }
        };

        const selected = pages[page] || pages.overview;
        const activePage = pages[page] ? page : "overview";

        // DEEPER REPORT — FULL WORKSPACE MODE
        const canvasArea = document.querySelector(".canvas-area");

        canvasArea?.classList.toggle(
            "home-deeper-report-mode",
            activePage === "deeperReport"
        );

        console.log("[PROPERTY INSIGHTS MODE]", {
            activePage,
            workflow: window.AppState?.project?.homeWorkflow?.type,
            modeEnabled: canvasArea?.classList.contains(
                "home-property-insights-mode"
            )
        });

        // PROPERTY INSIGHTS — FULL WORKSPACE MODE
        // Guided Measurement keeps the existing right-side panel.
        canvasArea?.classList.toggle(
            "home-property-insights-mode",
            activePage === "propertyInsights"
        );

        // SIMPLE REPORT — FULL MAIN WORKSPACE
        canvasArea?.classList.toggle(
            "home-simple-report-mode",
            activePage === "report" &&
            window.AppState?.project?.homeWorkflow?.type === "simple_report"
        );

        // SIMPLE REPORT — hide the Guided right panel.
        // Guided Measurement keeps its existing right panel.
        const guidedPanel = document.getElementById("homeGuidedRightPanel");

        if (guidedPanel) {
            guidedPanel.style.display =
                window.AppState?.project?.homeWorkflow?.type === "simple_report"
                    ? "none"
                    : "";
        }

        console.log("[HOME PAGE PANEL]", {
            activePage,
            workflow: window.AppState?.project?.homeWorkflow?.type,
            panelDisplay: document.getElementById("homeGuidedRightPanel")
                ? getComputedStyle(
                    document.getElementById("homeGuidedRightPanel")
                ).display
                : "not found"
        });

        const project = window.AppState?.project;
        const measurementState = project?.homeMeasurementState;

        if (measurementState?.measurementMethod) {
            window.HomeMeasurements.selectedMethod =
                measurementState.measurementMethod;
        }

        if (measurementState?.measurementMode) {
            window.HomeMeasurements.selectedMeasurementMode =
                measurementState.measurementMode;
        }

        if (activePage === "guided") {
            const project = window.AppState?.project;

            if (project) {
                const currentState = project.homeMeasurementState || {};

                project.homeMeasurementState = {
                    ...currentState,
                    status: currentState.initialMeasurementCompleted
                        ? "review"
                        : "guided",
                    currentPointId: currentState.currentPointId ?? null
                };

                saveHomeProject();
            }
        }

        workspace.querySelectorAll("[data-home-measurements-page]")
            .forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.homeMeasurementsPage === activePage
                );
            });

        const title = workspace.querySelector("#homeMeasurementsPageTitle");
        const subtitle = workspace.querySelector("#homeMeasurementsPageSubtitle");

        // PROPERTY INSIGHTS — DEDICATED MAIN WORKSPACE
        let propertyInsightsWorkspace =
            document.getElementById("homePropertyInsightsWorkspace");

        if (activePage === "propertyInsights") {
            const canvasWrap = document.getElementById("canvasWrap");

            if (!canvasWrap) {
                console.error("[PROPERTY INSIGHTS] Canvas workspace unavailable.");
                return;
            }

            if (!propertyInsightsWorkspace) {
                propertyInsightsWorkspace = document.createElement("div");

                propertyInsightsWorkspace.id = "homePropertyInsightsWorkspace";

                propertyInsightsWorkspace.style.cssText = `
            position:absolute;
            inset:0;
            z-index:500;
            display:none;
            overflow-y:auto;
            box-sizing:border-box;
            padding:24px;
            background:#ffffff;
        `;

                propertyInsightsWorkspace.innerHTML = `
            <div id="homePropertyInsightsPageContent"></div>
        `;

                canvasWrap.appendChild(propertyInsightsWorkspace);
            }
        }

        if (propertyInsightsWorkspace) {
            propertyInsightsWorkspace.style.display =
                activePage === "propertyInsights" ? "block" : "none";
        }

        const content = activePage === "propertyInsights"
            ? propertyInsightsWorkspace?.querySelector(
                "#homePropertyInsightsPageContent"
            )
            : [
                "method",
                "profile",
                "guided",
                "completed",
                "results",
                "historicalCycle",
                "report",
                "deeperUnderstanding",
                "deeperReport"
            ].includes(activePage)
                ? document.getElementById("homeGuidedRightPanelContent")
                : workspace.querySelector("#homeMeasurementsPageContent");

        if (!title || !subtitle || !content) {
            console.error("[HOME MEASUREMENTS] Page elements missing.");
            return;
        }

        title.textContent = selected.title;
        subtitle.textContent = selected.subtitle;

        // ==================================================
        // MEASUREMENT METHOD
        // ==================================================


        if (activePage === "method") {
            const currentMethod =
                window.HomeMeasurements?.selectedMethod || "rent_meter";

            const currentMode =
                window.HomeMeasurements?.selectedMeasurementMode || "computer";

            // Save default selections
            window.HomeMeasurements.selectedMeasurementMode = currentMode;
            window.HomeMeasurements.selectedMethod = currentMethod;

            // CURRENT HOME MEASUREMENT PROFILE
            const selectedMeasurementTypes =
                window.AppState?.project?.homeMeasurementProfile?.measurementTypes || ["rf"];

            const isRecommendedProfile =
                selectedMeasurementTypes.length === 1 &&
                selectedMeasurementTypes[0] === "rf";
            const measurementProfileOptions = [
                {
                    id: "rf",
                    icon: "📶",
                    label: "RF – Wireless Radiation"
                },
                {
                    id: "electric",
                    icon: "⚡",
                    label: "Electric Fields"
                },
                {
                    id: "magnetic",
                    icon: "🧲",
                    label: "Magnetic Fields"
                }
            ];

            const selectedProfileHtml = measurementProfileOptions
                .filter(option => selectedMeasurementTypes.includes(option.id))
                .map(option => `
        <div class="home-profile-option">
            <span class="home-profile-icon">${option.icon}</span>
            <div class="home-profile-info">
                <strong>${option.label}</strong>
                <small>
                    <span class="home-profile-check">✓</span>
                    Selected
                </small>
            </div>
        </div>
    `)
                .join("");

            const hasGuidedSubscription =
                window.homeMeasureMonthlyActive === true;

            const unlockProject = window.AppState?.project || {};

            const unlockProjectName =
                unlockProject.name || "Current Home Project";

            const unlockProjectId =
                unlockProject.project_id ?? unlockProject.id ?? "—";

            content.innerHTML = `


${!hasGuidedSubscription ? `
    <div class="home-measurements-placeholder home-setup-compact"
         style="
            padding:14px;
            background:#ffffff;
            border:1px solid #dbeafe;
            border-radius:14px;
            box-shadow:0 3px 12px rgba(37,99,235,0.06);
         ">

        <!-- HEADER -->
        <div style="
            display:flex;
            align-items:center;
            gap:10px;
            margin-bottom:13px;
        ">
            <div style="
                width:42px;
                height:42px;
                flex-shrink:0;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:12px;
                background:#eaf2ff;
                color:#2563eb;
                font-size:23px;
            ">〰</div>

            <div style="min-width:0;">
                <h2 style="
                    margin:0 0 4px;
                    font-size:17px;
                    line-height:1.2;
                    color:#172554;
                ">Unlock Guided Measurements</h2>

                <p style="
                    margin:0;
                    font-size:11px;
                    line-height:1.45;
                    color:#64748b;
                ">
                    Get full access to the Guided Measurement workflow
                    and continuously improve your property's EMF environment.
                </p>
            </div>
        </div>

        <!-- PROJECT IDENTITY -->
        <div style="
            display:flex;
            align-items:center;
            justify-content:space-between;
            gap:8px;
            padding:9px 10px;
            margin-bottom:11px;
            border:1px solid #dbeafe;
            border-radius:10px;
            background:#f8fbff;
        ">
            <div style="min-width:0;">
                <div style="
                    font-size:13px;
                    font-weight:700;
                    color:#1e293b;
                    overflow-wrap:anywhere;
                ">${unlockProjectName}</div>

                <div style="
                    display:inline-block;
                    margin-top:3px;
                    padding:2px 7px;
                    border-radius:10px;
                    background:#e5efff;
                    color:#1d4ed8;
                    font-size:10px;
                    font-weight:600;
                ">Project ID: #${unlockProjectId}</div>
            </div>

            <span style="
                flex-shrink:0;
                padding:5px 8px;
                border-radius:20px;
                background:#eaf2ff;
                color:#315b9b;
                font-size:10px;
                font-weight:600;
            ">⌖ Home Project</span>
        </div>

        <!-- PRICE -->
        <div style="
            display:flex;
            align-items:center;
            gap:12px;
            padding:10px 12px;
            margin-bottom:12px;
            border-radius:10px;
            background:#eaf2ff;
        ">
            <div>
                <strong id="homeGuidedMeasurementPrice"
                    style="
                        font-size:27px;
                        font-weight:800;
                        color:#172554;
                    ">Loading price...</strong>

                <span style="font-size:11px;color:#334155;">
                    / month
                </span>
            </div>

            <span style="
                padding:5px 9px;
                border-radius:20px;
                background:#d5e6ff;
                color:#1d4ed8;
                font-size:10px;
                font-weight:700;
            ">SUBSCRIPTION</span>
        </div>

        <!-- BENEFITS -->
        <div style="
            position:relative;
            display:grid;
            gap:9px;
            padding:2px 3px 13px;
        ">
            <div style="font-size:12px;color:#27364b;">
                <span style="color:#16a34a;font-weight:800;">✓</span>
                Automatic measurement points
            </div>

            <div style="font-size:12px;color:#27364b;">
                <span style="color:#16a34a;font-weight:800;">✓</span>
                Step-by-step guided measurements
            </div>

            <div style="font-size:12px;color:#27364b;">
                <span style="color:#16a34a;font-weight:800;">✓</span>
                Measurement progress and coverage
            </div>

            <div style="font-size:12px;color:#27364b;">
                <span style="color:#16a34a;font-weight:800;">✓</span>
                Property measurement history
            </div>

            <div style="font-size:12px;color:#27364b;">
                <span style="color:#16a34a;font-weight:800;">✓</span>
                Access to Deeper Understanding analyses
            </div>
        </div>

        <!-- UNLOCK BUTTON -->
        <button
    type="button"
    id="homeGuidedMeasurementUnlock"
    class="home-measurement-continue"
    style="
        width:100%;
        padding:12px 8px;
        border:0;
        border-radius:9px;
        font-size:12px;
        font-weight:700;
        background:#0752bd;
        color:#ffffff;
    "
>
    Unlock Guided Measurements
    <span id="homeGuidedMeasurementUnlockPrice"></span>
</button>

        <!-- LEARN MORE -->
        <details style="
            margin-top:11px;
            border:1px solid #cfe0fb;
            border-radius:9px;
            overflow:hidden;
        ">
            <summary style="
                padding:10px;
                cursor:pointer;
                background:#edf4ff;
                color:#174ea6;
                font-size:11px;
                font-weight:700;
            ">
                ⓘ Learn more about Guided Measurement
            </summary>

            <div style="
                padding:11px;
                background:#ffffff;
                font-size:11px;
                line-height:1.6;
                color:#475569;
            ">
                Guided Measurement helps you systematically assess
                electromagnetic conditions throughout your property.
                You will measure key Lifestyle Areas (Sleep, Rest,
                Work and Child) using automatic measurement points,
                with clear step-by-step guidance.

                <p style="margin-bottom:0;">
                    Your results are saved in your Property Health Record,
                    so you can track progress over time and access
                    Deeper Understanding analyses.
                </p>
            </div>
        </details>

    </div>
` : `


    <div class="home-measurements-placeholder home-setup-compact">

        <div class="home-setup-header">
            <h2>Measurement Setup</h2>
            <p>Set up how you will measure your home environment.</p>
        </div>

        <!-- 1. MEASUREMENT MODE -->

        <section class="home-setup-section">

            <h3>1. Measurement Mode</h3>

            <div class="home-measurement-method-options home-measurement-mode-options">

                <button
                    type="button"
                    data-measurement-mode="computer"
                    class="${currentMode === "computer" ? "active" : ""}"
                    aria-pressed="${currentMode === "computer"}"
                >
                    <span class="mode-icon">🖥️</span>
                    <span class="mode-card-content">
                        <strong>Computer</strong>
                        <small>Plan and enter measurements using your computer.</small>
                    </span>
                </button>
<button
    type="button"
    data-measurement-mode="mobile"
    class="${currentMode === "mobile" ? "active" : ""}"
    aria-pressed="${currentMode === "mobile"}"
>
    <span class="mode-icon">📱</span>
    <span class="mode-card-content">
        <strong>Mobile</strong>
        <small>Follow guided measurements using your phone.</small>
    </span>
</button>

            </div>
        </section>

        <!-- 2. MEASUREMENT METHOD -->

        <div id="homeMeasurementMeterOptions">

            <section class="home-setup-section">

                <h3>2. Measurement Method</h3>
                <p class="home-setup-hint">
                    Choose how you will get your EMF meter.
                </p>

                <div class="home-measurement-method-list">

                    <button
    type="button"
    data-measurement-method="own_meter"
    class="${currentMethod === "own_meter" ? "active" : ""}"
    aria-pressed="${currentMethod === "own_meter"}"
>
    <span class="method-icon">🏠</span>
    <span class="method-card-content">
        <strong>I have my own EMF meter</strong>
        <small>Use your compatible measuring device.</small>
    </span>
    <span class="method-arrow">›</span>
</button>

                    <button
                        type="button"
                        data-measurement-method="rent_meter"
                        class="${currentMethod === "rent_meter" ? "active" : ""}"
                        aria-pressed="${currentMethod === "rent_meter"}"
                    >
                        <span class="method-icon">📅</span>
                        <span class="method-card-content">
                            <strong>Rent an EMF meter</strong>
                            <small>Explore available rental options.</small>
                        </span>
                         <span class="method-arrow">›</span>
                    </button>

                    <button
    type="button"
    data-measurement-method="buy_meter"
class="home-measurement-buy-card ${currentMethod === "buy_meter" ? "active" : ""}"
aria-pressed="${currentMethod === "buy_meter"}"
>
                        <span class="method-icon">🛒</span>
                        <span class="method-card-content">
                            <strong>Buy an EMF meter</strong>
                            <small>Explore recommended measuring devices.</small>
                        </span>
                         <span class="method-arrow">›</span>
                    </button>

                </div>
            </section>

            <!-- 3. DEVICE -->

<section class="home-setup-section">

    <h3>3. Device</h3>

    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        padding:10px;
        border:1px solid #dbe3ef;
        border-radius:9px;
        background:#ffffff;
    ">

        <div style="
            width:42px;
            height:48px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:7px;
            background:#eff6ff;
            font-size:25px;
        ">
            📟
        </div>

        <div style="flex:1;min-width:0;">
            <strong style="
                display:block;
                font-size:12px;
                color:#1e293b;
            ">
                TriField TF2
            </strong>

            <small style="
                color:#64748b;
                font-size:10px;
            ">
                RF · Electric · Magnetic
            </small>
        </div>

        <button
            type="button"
            id="homeMeasurementChangeDevice"
            style="
                padding:7px 9px;
                border:1px solid #bfd5ff;
                border-radius:7px;
                background:#f5f9ff;
                color:#2563eb;
                font-size:10px;
                font-weight:600;
                cursor:pointer;
            "
        >
            Change Device
        </button>

    </div>
</section>
            <!-- 4. MEASUREMENT PROFILE -->

            <section class="home-setup-section">

               <div class="home-measurement-profile-summary">

    <div class="home-profile-heading">
        <h3>4. Measurement Profile</h3>
        ${isRecommendedProfile
                    ? '<span class="home-profile-recommended">Recommended</span>'
                    : ""}
    </div>

    <div class="home-profile-additional">
        ${selectedProfileHtml}
    </div>

    <button
        type="button"
        id="homeMeasurementEditProfile"
        class="home-profile-edit"
    >
        Change Profile
    </button>

</div>

            </section>

        </div>



        <p id="homeMeasurementMethodStatus" role="status">
            ${currentMode === "mobile"
                    ? "Mobile selected."
                    : currentMethod === "own_meter"
                        ? "Your own EMF meter selected."
                        : currentMethod === "rent_meter"
                            ? "Rental option selected."
                            : currentMethod === "buy_meter"
                                ? "Purchase option selected."
                                : "Choose your EMF meter option."}
        </p>

        <button
    type="button"
    id="homeMeasurementContinue"
    ${currentMethod ? "" : "hidden"}
    class="home-measurement-continue"
>
    ${currentMode === "mobile"
                    ? "Start Mobile Guided Measurement →"
                    : "Continue to Guided Measurement →"}
</button>

        </div>
`}
        `;
            window.loadHomeWorkflowSelectionPricing?.();

            const unlockButton = content.querySelector("#homeGuidedMeasurementUnlock");

            unlockButton?.addEventListener("click", async () => {
                if (typeof window.buyPlan !== "function") {
                    alert("Payment service is not available. Please try again.");
                    return;
                }

                unlockButton.disabled = true;

                try {
                    await window.buyPlan("home_measure_monthly");
                } finally {
                    unlockButton.disabled = false;
                }
            });

            content.querySelectorAll("[data-measurement-method]")
                .forEach(button => {
                    button.addEventListener("click", () => {
                        const method = button.dataset.measurementMethod;

                        window.HomeMeasurements.selectedMethod = method;

                        saveHomeProject().then(saved => {
                            console.log("[METHOD SAVE CHECK]", {
                                saved,
                                state: window.AppState?.project?.homeMeasurementState
                            });
                        });

                        const project = window.AppState?.project;

                        if (project) {
                            project.homeMeasurementState = {
                                ...(project.homeMeasurementState || {}),
                                measurementMethod: method
                            };

                            saveHomeProject();
                        }

                        content.querySelectorAll("[data-measurement-method]")
                            .forEach(option => {
                                const active = option === button;
                                option.classList.toggle("active", active);
                                option.setAttribute("aria-pressed", String(active));
                            });

                        const methodMessages = {
                            own_meter: "Your own EMF meter selected.",
                            rent_meter: "Rental option selected.",
                            buy_meter: "Purchase option selected."
                        };

                        content.querySelector("#homeMeasurementMethodStatus").textContent =
                            methodMessages[method] || "Choose your EMF meter option.";
                        content.querySelector("#homeMeasurementContinue").hidden =
                            window.HomeMeasurements.selectedMeasurementMode !== "computer";
                    });
                });

            // MEASUREMENT MODE SELECTION
            content.querySelectorAll("[data-measurement-mode]")
                .forEach(button => {
                    button.addEventListener("click", () => {
                        const mode = button.dataset.measurementMode;

                        window.HomeMeasurements.selectedMeasurementMode = mode;

                        content.querySelectorAll("[data-measurement-mode]")
                            .forEach(option => {
                                const active = option === button;

                                option.classList.toggle("active", active);
                                option.setAttribute("aria-pressed", String(active));
                            });

                        const status =
                            content.querySelector("#homeMeasurementMethodStatus");

                        if (status) {
                            status.textContent =
                                mode === "mobile"
                                    ? "Mobile selected."
                                    : window.HomeMeasurements.selectedMethod
                                        ? "Computer selected. Measurement method is ready."
                                        : "Computer selected. Choose your EMF meter option.";
                        }

                        const continueButton =
                            content.querySelector("#homeMeasurementContinue");



                        if (continueButton) {
                            continueButton.hidden =
                                !window.HomeMeasurements.selectedMethod;

                            continueButton.textContent =
                                mode === "mobile"
                                    ? "Start Mobile Guided Measurement →"
                                    : "Continue to Guided Measurement →";
                        }
                    });
                });

            // CHANGE MEASUREMENT PROFILE
            content.querySelector("#homeMeasurementEditProfile")
                ?.addEventListener("click", () => {
                    showPage("profile");
                });


            // CONTINUE TO GUIDED MEASUREMENT
            content.querySelector("#homeMeasurementContinue")
                ?.addEventListener("click", async () => {

                    console.log("[COMPUTER CONTINUE CHECK]", {
                        mode: window.HomeMeasurements?.selectedMeasurementMode,
                        method: window.HomeMeasurements?.selectedMethod,
                        profile: window.AppState?.project?.homeMeasurementProfile
                    });

                    if (!window.HomeMeasurements?.selectedMethod) {
                        return;
                    }

                    const existingProfile =
                        window.AppState?.project?.homeMeasurementProfile;

                    if (
                        existingProfile &&
                        Array.isArray(existingProfile.measurementTypes) &&
                        existingProfile.measurementTypes.includes("rf")
                    ) {
                        const cycleReady =
                            await ensureActiveMeasurementCycle();

                        if (!cycleReady) {
                            alert(
                                "Unable to start or restore your Measurement Cycle. Please try again."
                            );
                            return;
                        }

                        showPage("guided");

                    } else {
                        showPage("profile");
                    }
                });

        }


        // ==================================================
        // HOME MEASUREMENT PROFILE — INITIAL SETUP
        // ==================================================

        if (activePage === "profile") {
            const project = window.AppState?.project;

            const savedTypes =
                project?.homeMeasurementProfile?.measurementTypes || ["rf"];

            content.innerHTML = `
            <div class="home-measurements-placeholder" >
                    <h2>Measurement Profile</h2>

                    <p>
                        Choose which EMF types you want to measure.
                        RF is recommended for starting your home assessment.
                    </p>

                   <div style="
    padding:16px;
    border:1px solid #dbe3ef;
    border-radius:10px;
">
                        <label style="display:flex;gap:12px;align-items:center;">
                            <input type="checkbox"
    id="homeProfileRF"
    ${savedTypes.includes("rf") ? "checked" : ""}>
                            <strong>RF – Wireless Radiation</strong>
                            <span style="color:#047857;">Recommended</span>
                        </label>
                        <p style="margin:8px 0 0 28px;color:#64748b;">
                            Wi-Fi routers, mobile phones, Bluetooth devices
                            and other wireless signals.
                        </p>
                    </div>

                    <div style="
                        margin-top:12px;
                        padding:16px;
                        border:1px solid #dbe3ef;
                        border-radius:10px;
                    ">
                        <label style="display:flex;gap:12px;align-items:center;">
                            <input type="checkbox"
                                id="homeProfileElectric"
                                ${savedTypes.includes("electric") ? "checked" : ""}>
                            <strong>Electric Fields</strong>
                            <span style="color:#64748b;">Optional</span>
                        </label>
                        <p style="margin:8px 0 0 28px;color:#64748b;">
                            Electrical wiring and powered appliances.
                        </p>
                    </div>

                    <div style="
                        margin-top:12px;
                        padding:16px;
                        border:1px solid #dbe3ef;
                        border-radius:10px;
                    ">
                        <label style="display:flex;gap:12px;align-items:center;">
                            <input type="checkbox"
                                id="homeProfileMagnetic"
                                ${savedTypes.includes("magnetic") ? "checked" : ""}>
                            <strong>Magnetic Fields</strong>
                            <span style="color:#64748b;">Optional</span>
                        </label>
                        <p style="margin:8px 0 0 28px;color:#64748b;">
                            Magnetic fields associated with electrical currents.
                        </p>
                    </div>

                    <button
                        type="button"
                        id="homeProfileContinue"
                        style="
                            margin-top:20px;
                            padding:12px 22px;
                            border:0;
                            border-radius:8px;
                            background:#2563eb;
                            color:white;
                            cursor:pointer;
                        "
                    >
                        Save Profile & Continue
                    </button>
                </div >
            `;

            // REQUIRE AT LEAST ONE MEASUREMENT TYPE
            const profileCheckboxes = [
                content.querySelector("#homeProfileRF"),
                content.querySelector("#homeProfileElectric"),
                content.querySelector("#homeProfileMagnetic")
            ];

            profileCheckboxes.forEach(checkbox => {
                checkbox.addEventListener("change", () => {

                    const hasSelection = profileCheckboxes.some(
                        item => item.checked
                    );

                    if (!hasSelection) {
                        checkbox.checked = true;
                    }
                });
            });

            content.querySelector("#homeProfileContinue")
                ?.addEventListener("click", async () => {
                    const selectedTypes = [];

                    if (content.querySelector("#homeProfileRF").checked) {
                        selectedTypes.push("rf");
                    }

                    if (content.querySelector("#homeProfileElectric").checked) {
                        selectedTypes.push("electric");
                    }

                    if (content.querySelector("#homeProfileMagnetic").checked) {
                        selectedTypes.push("magnetic");
                    }

                    const saved = await window.HomeMeasurements
                        .saveHomeMeasurementProfile(selectedTypes);

                    console.log("[PROFILE SAVE RESULT]", saved);
                    console.log("[PROFILE SAVE PAGE]", "returning to method");
                    if (!saved) {
                        alert("Unable to save Measurement Profile. Please try again.");
                        return;
                    }

                    showPage("method");

                    console.log("[PROFILE SAVE COMPLETE]");
                });

            return;
        }


        // ==================================================
        // GUIDED MEASUREMENT — LIFESTYLE AREA SELECTION
        // ==================================================

        if (activePage === "guided") {

            if (window.homeMeasureMonthlyActive !== true) {
                showPage("method");
                return;
            }
            const method = window.HomeMeasurements?.selectedMethod;

            if (!method) {
                content.innerHTML = `
            <div class="home-measurements-placeholder" >
                        <h2>Choose Measurement Method First</h2>
                        <p>Select your measurement method before starting.</p>
                        <button type="button" id="homeMeasurementChooseMethod">
                            Choose Measurement Method
                        </button>
                    </div >
            `;

                content.querySelector("#homeMeasurementChooseMethod")
                    ?.addEventListener("click", () => showPage("method"));

                return;
            }

            const floor = window.HomeMeasurements?.getHomeFloor?.();
            const zones = Array.isArray(floor?.zones) ? floor.zones : [];

            const completion =
                window.HomeMeasurements?.getHomeMeasurementCompletion?.() || null;

            const activeCycle =
                window.AppState?.project?.activeMeasurementCycle || null;

            const cycleNumber = Number(activeCycle?.cycle_number || 1);

            const cycleTitle = cycleNumber === 1
                ? `Initial Measurement · Cycle ${cycleNumber} `
                : `Follow - up Measurement · Cycle ${cycleNumber} `;

            const cycleDescription = cycleNumber === 1
                ? "Your initial property measurement."
                : "A new measurement cycle. Your previous Deeper Understanding analysis is preserved.";

            content.innerHTML = `
            <div class="home-measurements-placeholder" >
                    <h2>Guided Measurement</h2>

                    <div style="
    margin:10px 0 12px;
    padding:11px 12px;
    background:#eff6ff;
    border:1px solid #bfdbfe;
    border-radius:9px;
">
    <div style="
        font-size:13px;
        font-weight:700;
        color:#1d4ed8;
    ">
        ${cycleTitle}
    </div>
    <p style="
        margin:4px 0 0;
        font-size:11px;
        line-height:1.45;
        color:#475569;
    ">
        ${cycleDescription}
    </p>
</div>

                    <p>
                        Select a Lifestyle Area to begin your guided
                        EMF measurements.
                    </p>
<div class="home-guided-method-summary" style="
    margin:10px 0 14px;
    padding:10px 12px;
    background:#f5f9ff;
    border:1px solid #d8e6ff;
    border-radius:10px;
">

    <!-- Measurement Method -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        font-size:12px;
    ">
        <span style="
            width:28px;
            height:28px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:7px;
            background:#e5efff;
            color:#2563eb;
            font-size:17px;
        ">▣</span>

        <span style="color:#475569;font-weight:600;">
            Method
        </span>

        <strong style="
            margin-left:auto;
            color:#1e293b;
            font-weight:600;
        ">
            ${method === "own_meter"
                    ? "Own EMF meter"
                    : method === "rent_meter"
                        ? "Meter rental"
                        : method === "buy_meter"
                            ? "Looking to buy an EMF meter"
                            : "Not selected"}
        </strong>
    </div>

    <!-- Measurement Profile -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        margin-top:8px;
        font-size:12px;
    ">
        <span style="
            width:28px;
            height:28px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:7px;
            background:#f0eaff;
            color:#7c3aed;
            font-size:19px;
            font-weight:700;
        ">∿</span>

        <span style="color:#475569;font-weight:600;">
            Profile
        </span>

        <strong style="
            margin-left:auto;
            padding:5px 10px;
            border-radius:20px;
            background:#e3efff;
            color:#2563eb;
            font-size:11px;
            font-weight:700;
        ">
            ${(() => {
                    const types =
                        window.AppState?.project
                            ?.homeMeasurementProfile?.measurementTypes || [];

                    const labels = {
                        rf: "RF",
                        electric: "Electric",
                        magnetic: "Magnetic"
                    };

                    return ["rf", "electric", "magnetic"]
                        .filter(type => types.includes(type))
                        .map(type => labels[type])
                        .join(" + ") || "Not selected";
                })()}
        </strong>
    </div>

    <div style="
        margin-top:9px;
        padding-top:8px;
        border-top:1px solid #dce8f8;
        display:flex;
        justify-content:flex-end;
    ">
        <button
            type="button"
            id="homeGuidedEditSettings"
            style="
                display:flex;
                align-items:center;
                gap:7px;
                padding:6px 11px;
                border:1px solid #bfd5ff;
                border-radius:7px;
                background:#eaf2ff;
                color:#2563eb;
                font-size:11px;
                font-weight:700;
                cursor:pointer;
            "
        >
            <span style="font-size:14px;">⚙</span>
            Edit Settings
        </button>
    </div>

</div>

                    ${completion && completion.totalPoints > 0 ? `
    <div class="home-guided-overall-progress" style="
        margin:8px 0 12px;
        padding:10px;
        background:#f5f9ff;
        border:1px solid #d8e6ff;
        border-radius:10px;
    ">
        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:8px;
        ">
            <strong style="font-size:12px;color:#1e293b;">
                Property Measurement Progress
            </strong>

            <strong style="
                font-size:16px;
                color:${completion.eligible ? '#16a34a' : '#2563eb'};
            ">
                ${completion.overallPercent}%
            </strong>
        </div>

        <div style="
            margin-top:6px;
            height:6px;
            background:#e5e7eb;
            border-radius:999px;
            overflow:hidden;
        ">
            <div style="
                width:${completion.overallPercent}%;
                height:100%;
                background:${completion.eligible ? '#16a34a' : '#2563eb'};
                border-radius:999px;
                transition:width 0.25s ease;
            "></div>
        </div>

        <div style="
            display:flex;
            justify-content:space-between;
            gap:8px;
            margin-top:6px;
            font-size:11px;
            color:#64748b;
        ">
            <span>
                ${completion.measuredPoints} of ${completion.totalPoints} points measured
            </span>

            <span>
                ${completion.remainingPoints} remaining
            </span>
        </div>

        <div style="
            margin-top:7px;
            padding-top:6px;
            border-top:1px solid #dce8f8;
            font-size:11px;
            font-weight:600;
            color:${completion.eligible ? '#15803d' : '#64748b'};
        ">
            ${completion.eligible
                        ? '✓ Minimum measurement coverage reached'
                        : 'Continue measuring to unlock Deeper Understanding'}
        </div>
    </div>
` : ''
                }

${completion?.eligible ? `
    <button
        type="button"
        id="homeGuidedViewResults"
        style="
            width:100%;
            margin:12px 0 18px;
            padding:14px;
            border:0;
            border-radius:9px;
            background:#087f8c;
            color:white;
            font-size:14px;
            font-weight:700;
            cursor:pointer;
        "
    >
        View Measurement Results →
    </button>
` : ''
                }

<h3>Select a Lifestyle Area</h3>

                    <div id="homeGuidedLifestyleAreaList">
                        ${zones.length
                    ? zones.map((zone, index) => {
                        const name =
                            zone.lifestylePresetLabel ||
                            zone.name ||
                            zone.zoneType ||
                            `Lifestyle Area ${index + 1}`;

                        const zoneIcon = zone.lifestylePresetImage || "";

                        const pointCount = Array.isArray(zone.measurementPoints)
                            ? zone.measurementPoints.length
                            : 0;

                        const measuredCount = (zone.measurementPoints || [])
                            .filter(point => point.status === "measured")
                            .length;

                        const remainingCount = pointCount - measuredCount;

                        const progressPercent = pointCount > 0
                            ? Math.round((measuredCount / pointCount) * 100)
                            : 0;

                        const isCompleted = pointCount > 0 && measuredCount === pointCount;

                        return `
                                    <button
                                        type="button"
                                        class="home-guided-room-option"
                                        data-lifestyle-index="${index}"
                                        style="
                                            display:flex;
                                            flex-direction:column;
                                            align-items:flex-start;
                                            gap:6px;
                                            width:100%;
                                            margin:10px 0;
                                            padding:16px;
                                            border:1px solid #d9e0e8;
                                            border-radius:10px;
                                            background:#ffffff;
                                            color:#1f2937;
                                            text-align:left;
                                            cursor:pointer;
                                        "
                                    >
                                      <div style="
    display:flex;
    align-items:center;
    gap:12px;
    width:100%;
">
    <img
        src="${escapeHtml(zoneIcon)}"
        alt=""
        style="
            width:48px;
            height:48px;
            object-fit:contain;
            flex-shrink:0;
        "
    />

    <strong>${escapeHtml(name)}</strong>

    <span style="
        margin-left:auto;
        color:#64748b;
        font-size:20px;
        font-weight:600;
    ">›</span>
</div>

<div style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    width:100%;
    font-size:13px;
    color:#64748b;
">
    <span>
        ${measuredCount} of ${pointCount} points measured
    </span>

    <strong style="
        color:${isCompleted ? '#16a34a' : '#64748b'};
    ">
        ${isCompleted ? 'Completed' : `${progressPercent}%`}
    </strong>
</div>

<div style="
    width:100%;
    height:6px;
    background:#e5e7eb;
    border-radius:999px;
    overflow:hidden;
">
    <div style="
        width:${progressPercent}%;
        height:100%;
        background:${isCompleted ? '#16a34a' : '#2563eb'};
        border-radius:999px;
        transition:width 0.25s ease;
    "></div>
</div>

<span style="font-size:12px;color:#94a3b8;">
    ${remainingCount} points remaining
</span>
                                    </button>
                                `;
                    }).join("")
                    : `
                                <p>
                                    No Lifestyle Areas found on this floor.
                                    Return to Home Wellness and add Lifestyle Areas first.
                                </p>
                            `
                }
                    </div>

${window.AppState?.project?.homeMeasurementState
                    ?.initialMeasurementCompleted ? `
    <button
        type="button"
        id="homeGuidedCompleteContinue"
        style="
            width:100%;
            margin-top:20px;
            padding:14px;
            border:0;
            border-radius:9px;
            background:#2563eb;
            color:white;
            font-weight:700;
            font-size:15px;
            cursor:pointer;
        "
    >
        Complete & Continue →
    </button>
` : ""
                }

        <p id="homeGuidedLifestyleStatus" role="status"></p>
                </div >
            `;

            content.querySelector("#homeGuidedEditSettings")
                ?.addEventListener("click", () => {
                    showPage("method");
                });

            content.querySelector("#homeGuidedCompleteContinue")
                ?.addEventListener("click", () => {
                    showPage("results");
                });

            content.querySelector("#homeGuidedViewResults")
                ?.addEventListener("click", () => {
                    showPage("results");
                });

            content.querySelectorAll("[data-lifestyle-index]")
                .forEach(button => {
                    button.addEventListener("click", () => {
                        const index = Number(button.dataset.lifestyleIndex);
                        const zone = zones[index];

                        if (!zone) return;

                        window.HomeMeasurements.openGuidedLifestyleArea(zone);
                    });
                });

            console.log("[HOME MEASUREMENTS] Guided Lifestyle Areas loaded", {
                floor: floor?.name || "Unknown floor",
                lifestyleAreaCount: zones.length,
                method
            });

            return;
        }


        // ==================================================
        // OVERVIEW, RESULTS AND REPORT PLACEHOLDERS
        // ==================================================

        if (activePage === "method") {
            return;
        }
        // ==================================================
        // ALL LIFESTYLE AREAS COMPLETED
        // ==================================================

        if (activePage === "completed") {
            const floor = window.HomeMeasurements?.getHomeFloor?.();
            const zones = Array.isArray(floor?.zones) ? floor.zones : [];

            const allPoints = getOrderedGuidedPoints(zones);
            const measuredPoints = allPoints.filter(
                item => item.point.status === "measured"
            );

            const measurementTypes =
                window.AppState?.project?.homeMeasurementProfile
                    ?.measurementTypes || [];

            content.innerHTML = `
            < div class="home-measurements-placeholder"
        style = "text-align:center;padding:30px 20px;" >

            <div style="
                width:76px;
                height:76px;
                margin:0 auto 18px;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:50%;
                background:#dcfce7;
                color:#16a34a;
                font-size:40px;
            ">✓</div>

            <h2 style="margin-bottom:8px;">
                All Lifestyle Areas Completed!
            </h2>

            <p style="color:#64748b;margin-bottom:24px;">
                You have successfully completed your guided
                measurements for this floor.
            </p>

            <div style="
                padding:18px;
                border:1px solid #dbe3ef;
                border-radius:12px;
                background:#f8fafc;
                text-align:left;
            ">
                <h3 style="margin:0 0 16px;">
                    Measurement Summary
                </h3>

                <div style="
                    display:flex;
                    justify-content:space-between;
                    margin-bottom:12px;
                ">
                    <span>Lifestyle Areas</span>
                    <strong>${zones.length}</strong>
                </div>

                <div style="
                    display:flex;
                    justify-content:space-between;
                    margin-bottom:12px;
                ">
                    <span>Measurement Points</span>
                    <strong>${measuredPoints.length} / ${allPoints.length}</strong>
                </div>

                <div style="
                    display:flex;
                    justify-content:space-between;
                ">
                    <span>Measured EMF Types</span>
                    <strong>${measurementTypes.length}</strong>
                </div>
            </div>

            <button
                type="button"
                id="homeCompletedViewResults"
                style="
                    width:100%;
                    margin-top:22px;
                    padding:14px;
                    border:0;
                    border-radius:9px;
                    background:#2563eb;
                    color:white;
                    font-weight:700;
                    cursor:pointer;
                "
            >
                View Results →
            </button>

            <button
                type="button"
                id="homeCompletedBackToAreas"
                style="
                    width:100%;
                    margin-top:10px;
                    padding:12px;
                    border:1px solid #cbd5e1;
                    border-radius:9px;
                    background:white;
                    color:#334155;
                    font-weight:600;
                    cursor:pointer;
                "
            >
                Back to Lifestyle Areas
            </button>
        </div >
            `;

            content.querySelector("#homeCompletedViewResults")
                ?.addEventListener("click", () => showPage("results"));

            content.querySelector("#homeCompletedBackToAreas")
                ?.addEventListener("click", () => showPage("guided"));

            return;
        }

        const resultsFloor = window.HomeMeasurements?.getHomeFloor?.();
        const resultsZones = Array.isArray(resultsFloor?.zones)
            ? resultsFloor.zones
            : [];

        const resultsPoints = getOrderedGuidedPoints(resultsZones);

        // DEEPER UNDERSTANDING — ALL PROJECT FLOORS ELIGIBILITY
        const resultsCompletion =
            window.HomeMeasurements?.getHomeMeasurementCompletion?.() || null;

        const measuredResultsPoints = resultsPoints.filter(
            item => item.point.status === "measured"
        );

        const measurementTypeLabels = {
            rf: "RF",
            electric: "Electric",
            magnetic: "Magnetic"
        };


        // Show only EMF types that have actual saved readings.
        const resultsMeasurementTypes = ["rf", "electric", "magnetic"]
            .filter(type =>
                measuredResultsPoints.some(item => {
                    const value = item.point.readings?.[type];
                    return value !== null &&
                        value !== undefined &&
                        value !== "" &&
                        Number.isFinite(Number(value));
                })
            );

        const zoneResults = resultsZones.map(zone => {
            const points = Array.isArray(zone.measurementPoints)
                ? zone.measurementPoints
                : [];

            const measuredPoints = points.filter(
                point => point.status === "measured"
            );

            const getAverage = type => {
                const values = measuredPoints
                    .map(point => point.readings?.[type])
                    .filter(value =>
                        value !== null &&
                        value !== undefined &&
                        value !== "" &&
                        Number.isFinite(Number(value))
                    )
                    .map(Number);

                return values.length
                    ? values.reduce((sum, value) => sum + value, 0) / values.length
                    : null;
            };

            return {
                name: zone.lifestylePresetLabel ||
                    zone.name ||
                    "Lifestyle Area",
                pointCount: points.length,
                measuredCount: measuredPoints.length,
                averageRF: getAverage("rf"),
                averageElectric: getAverage("electric"),
                averageMagnetic: getAverage("magnetic")
            };
        });

        const pageContent = {
            overview: `
            < h2 > Measure Your Home</h2 >
            <p>Your guided path from setup to real EMF readings.</p>
            <p>Choose Measurement Method to begin.</p>
            <button type="button" id="homeOverviewChooseMethod">
                Choose Measurement Method
            </button>
        `,
            results: `
            <div style = "padding:6px 0;" >

    <h2 style="margin:0 0 4px;">
        Measurement Results
    </h2>

    <p style="
        color:#64748b;
        font-size:12px;
        line-height:1.45;
        margin:0 0 12px;
    ">
        Overview of EMF measurements in your Lifestyle Areas.
    </p>

        <!--CURRENT MEASUREMENT CYCLE-- >
    <div style="
        margin-bottom:12px;
        padding:11px 12px;
        border:1px solid #bfdbfe;
        border-radius:9px;
        background:#eff6ff;
    ">
        <div style="
            font-size:10px;
            font-weight:700;
            letter-spacing:0.4px;
            color:#1d4ed8;
        ">
            ${Number(window.AppState?.project?.activeMeasurementCycle?.cycle_number || 1) > 1
                    ? "FOLLOW-UP MEASUREMENT"
                    : "INITIAL MEASUREMENT"}
        </div>

        <div style="
            margin-top:4px;
            font-size:15px;
            font-weight:700;
            color:#1e293b;
        ">
            Measurement Cycle ${Number(window.AppState?.project?.activeMeasurementCycle?.cycle_number || 1)}
        </div>

        <p style="
            margin:4px 0 0;
            font-size:11px;
            line-height:1.45;
            color:#475569;
        ">
            These results belong to this measurement cycle.
            Previous analyses remain preserved in your history.
        </p>

        <button
    type="button"
    class="homeDeeperHistoryOpenReport"
    data-analysis-id="${Number(window.homeDeeperFirstAnalysisId || 0)}"
    style="
        margin-top:9px;
        padding:8px 12px;
        border:1px solid #bfdbfe;
        border-radius:7px;
        background:#ffffff;
        color:#087f8c;
        font-size:12px;
        font-weight:700;
        cursor:pointer;
    "
>
    ← View Previous Analysis · Cycle 1
</button>
    </div>

    <!--MEASUREMENT SUMMARY-- >
    <div style="
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:7px;
        margin-bottom:14px;
    ">
        <div style="
            padding:10px 11px;
            border:1px solid #dbe3ef;
            border-radius:9px;
            background:#ffffff;
        ">
            <div style="font-size:11px;color:#64748b;">
                Lifestyle Areas
            </div>
            <strong style="font-size:23px;line-height:1.3;">
                ${resultsZones.length}
            </strong>
        </div>

        <div style="
            padding:10px 11px;
            border:1px solid #dbe3ef;
            border-radius:9px;
            background:#ffffff;
        ">
            <div style="font-size:11px;color:#64748b;">
                Measurement Points
            </div>
            <strong style="font-size:23px;line-height:1.3;">
                ${measuredResultsPoints.length} / ${resultsPoints.length}
            </strong>
        </div>

        <div style="
            padding:10px 11px;
            border:1px solid #dbe3ef;
            border-radius:9px;
            background:#ffffff;
            grid-column:1 / -1;
        ">
            <div style="font-size:11px;color:#64748b;">
                Measured EMF Types
            </div>
            <strong style="font-size:14px;line-height:1.4;">
                ${resultsMeasurementTypes.map(type =>
                        type === "rf" ? "RF" :
                            type === "electric" ? "Electric" :
                                type === "magnetic" ? "Magnetic" : type
                    ).join(" + ") || "Not selected"}
            </strong>
        </div>
    </div>

        <!--LIFESTYLE AREA RESULTS-- >
        <h3 style="margin:0 0 12px;">
            Lifestyle Area Results
        </h3>

        <div style="
            display:flex;
            flex-direction:column;
            gap:10px;
        ">
            ${zoneResults.map(zone => `
                <div style="
                    padding:14px;
                    border:1px solid #dbe3ef;
                    border-radius:10px;
                    background:#ffffff;
                ">
                    <strong style="font-size:14px;">
                        ${escapeHtml(zone.name)}
                    </strong>

                    <div style="
                        display:flex;
                        justify-content:space-between;
                        gap:8px;
                        margin-top:9px;
                        font-size:12px;
                        color:#64748b;
                    ">
                        <span>
                            ${zone.measuredCount} of ${zone.pointCount} points measured
                        </span>

                        <div style="
    display:flex;
    flex-direction:column;
    align-items:flex-end;
    gap:4px;
    text-align:right;
    font-size:12px;
    color:#334155;
">
    ${zone.averageRF !== null ? `
        <strong>RF: ${zone.averageRF.toFixed(1)} µW/m²</strong>
    ` : ""}

    ${zone.averageElectric !== null ? `
        <strong>Electric: ${zone.averageElectric.toFixed(1)} V/m</strong>
    ` : ""}

    ${zone.averageMagnetic !== null ? `
        <strong>Magnetic: ${zone.averageMagnetic.toFixed(2)} µT</strong>
    ` : ""}

    ${zone.averageRF === null &&
                            zone.averageElectric === null &&
                            zone.averageMagnetic === null
                            ? "Measurement data unavailable"
                            : ""}
</div>
                    </div>
                </div>
            `).join("")}
        </div>

               <!--ACTIONS -->
            <div style="margin-top:22px;">

                <button
                    type="button"
                    id="homeResultsBack"
                    style="
                    width:100%;
                    padding:12px;
                    border:1px solid #cbd5e1;
                    border-radius:9px;
                    background:#ffffff;
                    font-weight:600;
                    cursor:pointer;
                    margin-bottom:16px;
                "
                >
                    ← Back to Guided Measurement
                </button>

                ${!resultsCompletion?.eligible && window.homeDeeperAnalysisPurchased !== true ? `
                <div style="
                    padding:18px;
                    border:1px solid #dbe3ef;
                    border-radius:12px;
                    background:#f8fafc;
                ">
                    <strong>Deeper Understanding</strong>
                    <p style="font-size:13px;color:#64748b;margin:8px 0;">
                        Complete the minimum measurement coverage to unlock
                        your detailed EMF analysis.
                    </p>
                    <div style="font-size:14px;font-weight:700;">
                        ${resultsCompletion?.overallPercent ?? 0}% completed
                    </div>
           ` : window.homeDeeperAnalysisPurchased !== true ? `
                <div style="
                    padding:20px;
                    border:1px solid #cbd5e1;
                    border-radius:12px;
                    background:#ffffff;
                ">
                    <div style="
                        font-size:11px;
                        font-weight:700;
                        color:#2563eb;
                        letter-spacing:0.7px;
                        margin-bottom:8px;
                    ">
                        YOUR NEXT STEP
                    </div>

                    <h3 style="margin:0 0 8px;font-size:20px;">
                        Deeper Understanding
                    </h3>

                    <p style="font-size:13px;color:#64748b;line-height:1.5;">
                        Get a detailed interpretation of your home's EMF
                        measurements, Lifestyle Areas and prioritised
                        recommendations.
                    </p>

                    <ul style="
                        padding-left:19px;
                        font-size:13px;
                        line-height:1.8;
                        color:#334155;
                    ">
                        <li>RF, Electric and Magnetic analysis</li>
                        <li>Lifestyle Area insights</li>
                        <li>Prioritised recommendations</li>
                        <li>Detailed Property Health PDF</li>
                    </ul>

                    <div style="
                        display:flex;
                        justify-content:space-between;
                        align-items:center;
                        margin-top:16px;
                    ">
                        <strong style="font-size:24px;">€49</strong>
                        <span style="font-size:12px;color:#64748b;">
                            One-time payment
                        </span>
                    </div>

                    <button
                        type="button"
                        id="homeDeeperPurchase"
                        style="
                            width:100%;
                            margin-top:14px;
                            padding:14px;
                            border:0;
                            border-radius:9px;
                            background:#2563eb;
                            color:white;
                            font-weight:700;
                            cursor:pointer;
                        "
                    >
                        Unlock Deeper Understanding →
                    </button>
                </div>
            ` : `
<div style="
    padding:16px;
    border:1px solid #d7e9e9;
    border-radius:12px;
    background:linear-gradient(135deg,#f5ffff 0%,#ffffff 100%);
    box-shadow:0 2px 8px rgba(15,23,42,0.04);
">

    <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        margin-bottom:8px;
    ">
        <span style="
            display:inline-flex;
            align-items:center;
            gap:5px;
            padding:4px 9px;
            border-radius:20px;
            background:#dcfce7;
            color:#15803d;
            font-size:10px;
            font-weight:800;
        ">
            ✓ PURCHASED
        </span>

        <span style="
            width:30px;
            height:30px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:9px;
            background:#e0f2f1;
            color:#087f8c;
            font-size:20px;
        ">◈</span>
    </div>

    <h3 style="
        margin:0 0 4px;
        font-size:17px;
        font-weight:800;
        color:#172554;
    ">
        Deeper Understanding
    </h3>

    <p style="
        margin:0 0 10px;
        font-size:12px;
        line-height:1.4;
        color:#64748b;
    ">
        Gain a deeper understanding of your property's EMF
        environment with an in-depth analysis.
    </p>

        ${(() => {
                    const analysis = Array.isArray(window.homeDeeperAnalyses)
                        ? window.homeDeeperAnalyses[0]
                        : null;

                    if (!analysis) return "";

                    const cycleNumber = analysis.measurement_cycle_number ?? "—";
                    const coveragePercent = analysis.coverage_percent ?? "—";

                    return `
            <div style="
                padding:10px 12px;
                margin-bottom:10px;
                border:1px solid #dbeafe;
                border-radius:9px;
                background:#eff6ff;
            ">
                <div style="
                    font-size:11px;
                    color:#64748b;
                    margin-bottom:5px;
                ">
                    Analysis linked to
                </div>

                <div style="
                    font-size:13px;
                    font-weight:700;
                    color:#1e40af;
                ">
                    Measurement Cycle ${cycleNumber}
                </div>

                <div style="
                    margin-top:5px;
                    font-size:12px;
                    color:#334155;
                ">
                    Analysis coverage:
                    <strong>${coveragePercent}%</strong>
                </div>
            </div>
        `;
                })()}

    <div style="
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:8px;
        padding:9px 10px;
        margin-bottom:10px;
        border-radius:9px;
        background:#e5f5f3;
    ">
        <div style="display:flex;align-items:center;gap:9px;">
            <span style="font-size:22px;color:#087f8c;">◈</span>
            <div>
                <div style="font-size:11px;color:#334155;">
                    Analysis credits
                </div>
                <div style="
                    font-size:14px;
                    font-weight:800;
                    color:#087f8c;
                ">
                    ${Number(window.homeDeeperAnalysisCreditsAvailable || 0)} available
                </div>
            </div>
        </div>

        <div style="
            font-size:10px;
            color:#475569;
            white-space:nowrap;
        ">
            ${Number(window.homeDeeperAnalysisCreditsPurchased || 0)} purchased · ${Number(window.homeDeeperAnalysisCreditsUsed || 0)} used
        </div>
    </div>

    <ul style="
        list-style:none;
        padding:0;
        margin:0 0 10px;
        font-size:11px;
        line-height:1.8;
        color:#334155;
    ">
        <li>✓ Detailed EMF analysis & interpretation</li>
        <li>✓ Health risk assessment</li>
        <li>✓ Personalised recommendations & action plan</li>
    </ul>

    <div style="
        margin:0 0 10px;
        font-size:14px;
        font-weight:800;
        color:#15803d;
    ">
        Paid · €49
    </div>

    <div style="
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:6px;
    ">
        <button
            type="button"
            id="homeDeeperOpenReport"
            style="
                min-width:0;
                padding:10px 7px;
                border:0;
                border-radius:8px;
                background:#087f8c;
                color:#ffffff;
                font-size:10px;
                font-weight:700;
                cursor:pointer;
            "
        >
            ↗ Open Deeper Report
        </button>

        <button
            type="button"
            id="homeDeeperBuyAdditional"
            style="
                min-width:0;
                padding:10px 7px;
                border:1px solid #38a5c3;
                border-radius:8px;
                background:#ffffff;
                color:#164e63;
                font-size:10px;
                font-weight:700;
                cursor:pointer;
            "
        >
            + Buy Additional · €29
        </button>
    </div>

        <div style="
        margin-top:9px;
        text-align:center;
    ">
        <button
            type="button"
            id="homeDeeperAdditionalInfo"
            style="
                padding:3px 6px;
                border:0;
                background:transparent;
                color:#087f8c;
                font-size:10px;
                font-weight:600;
                text-decoration:underline;
                cursor:pointer;
            "
        >
            More info about Additional Analysis
        </button>
    </div>

</div>

            `}

            </div>

    </div >
            `,
            propertyInsights: `
    <div style="
        max-width:1100px;
        margin:0 auto;
        padding:8px 0 24px;
    ">

        <h2 style="margin:0 0 6px;font-size:23px;">
            Property Insights
        </h2>

        <p style="
            font-size:13px;
            color:#64748b;
            margin:0 0 20px;
        ">
            Understand your property's EMF environment.
        </p>

        <div id="homePropertyInsightsContent">
            Loading Property Insights...
        </div>

        <div style="
            margin-top:16px;
            padding:14px 16px;
            background:#f1f5f9;
            border-radius:9px;
            color:#64748b;
            font-size:12px;
            line-height:1.6;
        ">
            This is a general property information preview.
            Detailed exposure analysis and personalised
            recommendations are available in the full report.
        </div>

    </div>
`,
            report: `
            < h2 > Simple Property EMF Report</h2 >

                <p>
                    Get a clear overview of your property's EMF environment.
                </p>

                <p>
                    Your report includes a property overview
                    with a summary of the measured environment.
                </p>

                <div style="margin-top:24px;">

                    <div
                        id="homeSimpleReportPrice"
                        style="font-size:28px;font-weight:700;margin-bottom:16px;"
                    >
                        Loading price...
                    </div>

                    <div
                        id="homeSimpleReportStatus"
                        style="margin-bottom:16px;"
                    ></div>

                    <button
                        type="button"
                        id="homeSimpleReportAction"
                        style="
                            padding:14px 24px;
                            border:0;
                            border-radius:8px;
                            background:#2563eb;
                            color:white;
                            font-weight:700;
                            cursor:pointer;
                        "
                    >
                        Purchase Simple Report
                    </button>

                </div>
        `,


            deeperUnderstanding: `
            < div style = "
        max - width: 1000px;
        margin: 0 auto;
        ">

            < div style = "
        padding: 18px;
        border: 1px solid #cbdfe8;
        border - radius: 12px;
        background: #ffffff;
        ">

            < !--HEADER -->
            <div style="
                padding-bottom:16px;
                border-bottom:1px solid #e2e8f0;
            ">
                <h2 style="
                    margin:0 0 6px;
                    font-size:20px;
                    font-weight:800;
                    color:#0f172a;
                ">
                    Deeper Understanding
                </h2>

                <p style="
                    margin:0 0 10px;
                    font-size:13px;
                    color:#64748b;
                ">
                    Your purchased analysis and report history
                </p>

                <div id="homeDeeperOriginalPurchaseStatus">
                    Loading purchase status...
                </div>
            </div>

            <!--ANALYSIS HISTORY-- >
            <div style="
                padding:18px 0;
                border-bottom:1px solid #e2e8f0;
            ">
                <h3 style="
                    margin:0 0 14px;
                    font-size:17px;
                    color:#1e293b;
                ">
                    Analysis History
                </h3>

                <div id="homeDeeperAnalysisHistory">
                    Loading saved analyses...
                </div>
            </div>

            <!--FOLLOW - UP MEASUREMENT-- >
            <div
                id="homeDeeperRepeatAnalysisSection"
                style="padding-top:18px;"
            >
                Loading Follow-up Measurement status...
            </div>

        </div >

            <button
                type="button"
                id="homeDeeperModuleBack"
                style="
                margin-top:16px;
                padding:10px 16px;
                border:1px solid #cbd5e1;
                border-radius:8px;
                background:#ffffff;
                cursor:pointer;
            "
            >
                ← Back to Measurements
            </button>

    </div >
            `,


            deeperReport: `
            < div style = "max-width:1000px;margin:0 auto;" >

                    <button
                        type="button"
                        id="homeDeeperReportBack"
                        style="
                            padding:10px 16px;
                            border:1px solid #cbd5e1;
                            border-radius:8px;
                            background:white;
                            cursor:pointer;
                            margin-bottom:20px;
                        "
                    >
                        ← Back
                    </button>

                    <div id="homeDeeperReportContent">
                        Loading your Deeper Understanding Report...
                    </div>


                </div >
            `,
            historicalCycle: `
            <div class="home-measurements-placeholder" >

        <div style="
            padding:12px;
            margin-bottom:14px;
            border:1px solid #fecaca;
            border-radius:10px;
            background:#fef2f2;
            color:#991b1b;
            font-size:14px;
            font-weight:800;
            text-align:center;
        ">
            🔒 READ ONLY — HISTORICAL DATA
        </div>

        <div id="homeHistoricalCycleNavigation"
             style="margin-bottom:16px;">
            Loading cycle navigation...
        </div>

        <div id="homeHistoricalCycleContent">
            Loading historical Measurement Cycle...
        </div>

    </div >
            `,
        };

        content.innerHTML = `
            <div class="home-measurements-placeholder" >
                ${pageContent[activePage] || pageContent.overview}
            </div >
            `;


        // ==================================================
        // PROPERTY INSIGHTS — COMPLETE PROPERTY OVERVIEW
        // ==================================================

        if (activePage === "propertyInsights") {

            const project = window.AppState?.project;

            const insightsContainer = content.querySelector(
                "#homePropertyInsightsContent"
            );

            if (insightsContainer && project) {

                const workflowType =
                    project.homeWorkflow?.type || "not_selected";

                const escapeHtml = value =>
                    String(value ?? "").replace(
                        /[&<>"']/g,
                        char => ({
                            "&": "&amp;",
                            "<": "&lt;",
                            ">": "&gt;",
                            '"': "&quot;",
                            "'": "&#39;"
                        })[char]
                    );

                const floors = workflowType === "guided_measurement"
                    ? (
                        window.getHomeMeasurementFloors?.() ||
                        (Array.isArray(project.floors) ? project.floors : [])
                    )
                    : (
                        Array.isArray(project.floors) ? project.floors : []
                    );

                const zones = floors.flatMap(floor =>
                    Array.isArray(floor?.zones)
                        ? floor.zones
                        : []
                );

                const indoorSources = floors.flatMap(floor =>
                    Array.isArray(floor?.sources)
                        ? floor.sources
                        : []
                );

                const outdoorSources = Array.isArray(project.outdoorSources)
                    ? project.outdoorSources
                    : [];

                const allSources = [
                    ...indoorSources,
                    ...outdoorSources
                ];

                const indoorTypes = [
                    { label: "WiFi Router", types: ["wifi_router"] },
                    { label: "Bluetooth", types: ["bluetooth"] },
                    { label: "Smart Meter", types: ["smart_meter"] },
                    { label: "Panel", types: ["electrical_panel"] }
                ];

                const outdoorTypes = [
                    { label: "Tower", types: ["mobile_tower"] },
                    { label: "Solar", types: ["solar_inverter", "solar"] },
                    { label: "EV Charger", types: ["ev_charger"] },
                    { label: "Heat Pump", types: ["heat_pump"] },
                    { label: "Battery", types: ["battery_storage"] },
                    { label: "Power Lines", types: ["power_lines"] },
                    { label: "Substation", types: ["electrical_substation"] },
                    { label: "Generator", types: ["generator"] }
                ];

                const renderSourceRows = (sources, definitions) => {
                    const units =
                        window.getProjectUnits?.() ||
                        project?.units ||
                        "m";

                    const isFeet = ["ft", "feet", "foot", "imperial"].includes(
                        String(units).toLowerCase()
                    );

                    const heightUnit = isFeet ? "ft" : "m";

                    const rows = definitions.flatMap(item => {
                        const matchingSources = sources.filter(source =>
                            item.types.includes(
                                String(source?.type || "").toLowerCase()
                            )
                        );

                        if (!matchingSources.length) {
                            return [{
                                label: item.label,
                                state: "—",
                                height: "—",
                                empty: true
                            }];
                        }

                        return matchingSources.map((source, index) => {
                            const rawState = String(
                                source?.state || "UNKNOWN"
                            ).toUpperCase();

                            const state = [
                                "ON",
                                "OFF",
                                "STANDBY",
                                "INTERMITTENT",
                                "UNKNOWN"
                            ].includes(rawState)
                                ? rawState
                                : "UNKNOWN";

                            const stateStyles = {
                                ON: {
                                    background: "#dcfce7",
                                    color: "#166534",
                                    dot: "#16a34a"
                                },
                                OFF: {
                                    background: "#f1f5f9",
                                    color: "#475569",
                                    dot: "#64748b"
                                },
                                STANDBY: {
                                    background: "#dbeafe",
                                    color: "#1d4ed8",
                                    dot: "#3b82f6"
                                },
                                INTERMITTENT: {
                                    background: "#fef3c7",
                                    color: "#92400e",
                                    dot: "#d97706"
                                },
                                UNKNOWN: {
                                    background: "#f1f5f9",
                                    color: "#475569",
                                    dot: "#94a3b8"
                                }
                            };

                            const stateStyle = stateStyles[state];

                            const rawHeight = source?.sourceHeightM;

                            const height =
                                rawHeight !== null &&
                                    rawHeight !== undefined &&
                                    rawHeight !== "" &&
                                    Number.isFinite(Number(rawHeight))
                                    ? isFeet
                                        ? `${(
                                            Number(rawHeight) * 3.280839895
                                        ).toFixed(2)} ${heightUnit}`
                                        : `${Number(rawHeight).toFixed(2)} ${heightUnit}`
                                    : "Not provided";

                            return {
                                label: matchingSources.length > 1
                                    ? `${item.label} ${index + 1}`
                                    : item.label,
                                state,
                                stateStyle,
                                height,
                                empty: false
                            };
                        });
                    });

                    return `
        <div style="
            display:grid;
            grid-template-columns:minmax(0,1fr) 105px 110px;
            gap:8px;
            padding:0 0 10px;
            border-bottom:1px solid #e2e8f0;
            color:#64748b;
            font-size:10px;
            font-weight:600;
            text-transform:uppercase;
            letter-spacing:0.04em;
        ">
            <span>Source</span>
            <span style="text-align:right;">Operating State</span>
            <span style="text-align:right;">Source Height</span>
        </div>

        ${rows.map(row => `
            <div style="
                display:grid;
                grid-template-columns:minmax(0,1fr) 105px 110px;
                align-items:center;
                gap:8px;
                padding:12px 0;
                border-bottom:1px solid #f1f5f9;
                font-size:12px;
            ">
                <span style="
                    color:#1e293b;
                    font-weight:600;
                    overflow-wrap:anywhere;
                ">
                    ${escapeHtml(row.label)}
                </span>

                <span style="
    display:flex;
    justify-content:flex-end;
    align-items:center;
">
    ${row.state === "—"
                            ? `<span style="
            color:#94a3b8;
            font-size:12px;
        ">—</span>`
                            : (() => {
                                const badge = row.stateStyle || {
                                    background: "#f1f5f9",
                                    color: "#475569",
                                    dot: "#94a3b8"
                                };

                                return `
                <span style="
                    display:inline-flex;
                    align-items:center;
                    gap:6px;
                    padding:4px 9px;
                    border-radius:20px;
                    background:${badge.background};
                    color:${badge.color};
                    font-size:10px;
                    font-weight:700;
                    white-space:nowrap;
                ">
                    <span style="
                        width:6px;
                        height:6px;
                        border-radius:50%;
                        background:${badge.dot};
                    "></span>
                    ${row.state}
                </span>
            `;
                            })()}
</span>

                <span style="
                    text-align:right;
                    color:#475569;
                    white-space:nowrap;
                ">
                    ${row.height}
                </span>
            </div>
        `).join("")}
    `;
                };

                const workflowLabel =
                    workflowType === "simple_report"
                        ? "Simple Property Report"
                        : workflowType === "guided_measurement"
                            ? "Guided Measurement"
                            : "Workflow not selected";

                const projectName = escapeHtml(
                    project.name || "Home Property"
                );

                const firstFloor = floors[0];

                const floorImage =
                    firstFloor?.image?.src || null;

                const floorPlanHtml = floorImage
                    ? `
                <img
                    src="${escapeHtml(floorImage)}"
                    alt="Property Floor Plan"
                    style="
                        display:block;
                        width:100%;
                        max-height:360px;
                        object-fit:contain;
                        border-radius:7px;
                        background:#f8fafc;
                    "
                />
            `
                    : `
                <div style="
                    min-height:180px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    background:#f8fafc;
                    border-radius:7px;
                    color:#94a3b8;
                    font-size:13px;
                ">
                    Floor Plan Preview Unavailable
                </div>
            `;

                const floorPlanPreviewHtml =
                    workflowType === "simple_report" && floorImage
                        ? `
                    <div style="
                        position:relative;
                        width:100%;
                        overflow:hidden;
                        border-radius:8px;
                        background:#f1f5f9;
                    ">
                        <div style="
                            filter:blur(8px);
                            opacity:0.85;
                            pointer-events:none;
                            user-select:none;
                        ">
                            ${floorPlanHtml}
                        </div>

                        <div style="
                            position:absolute;
                            inset:0;
                            display:flex;
                            align-items:center;
                            justify-content:center;
                            padding:16px;
                            background:rgba(255,255,255,0.08);
                        ">
                            <div style="
                                width:min(88%,340px);
                                padding:17px;
                                border-radius:13px;
                                background:rgba(255,255,255,0.90);
                                box-shadow:0 8px 30px rgba(15,23,42,0.12);
                                text-align:center;
                            ">
                                <div style="
                                    font-size:22px;
                                    margin-bottom:5px;
                                ">🔒</div>

                                <strong style="
                                    display:block;
                                    font-size:14px;
                                    line-height:1.35;
                                ">
                                    Detailed heatmap available
                                    in Full Property Report
                                </strong>

                                <span style="
                                    display:block;
                                    margin-top:6px;
                                    color:#64748b;
                                    font-size:12px;
                                    line-height:1.4;
                                ">
                                    Full exposure visualization
                                    and detailed property analysis.
                                </span>
                            </div>
                        </div>
                    </div>
                    `
                        : floorPlanHtml;

                // GUIDED MEASUREMENT — ACTUAL COVERAGE

                const guidedAllPoints = zones.flatMap(zone =>
                    Array.isArray(zone.measurementPoints)
                        ? zone.measurementPoints
                        : []
                );

                const guidedMeasuredPoints = guidedAllPoints.filter(point =>
                    point.status === "measured"
                );

                const guidedCoveragePercent = guidedAllPoints.length
                    ? Math.round(
                        (guidedMeasuredPoints.length / guidedAllPoints.length) * 100
                    )
                    : 0;

                const guidedMeasurementTypes = ["rf", "electric", "magnetic"]
                    .filter(type =>
                        guidedMeasuredPoints.some(point => {
                            const value = point.readings?.[type];

                            return value !== null &&
                                value !== undefined &&
                                value !== "" &&
                                Number.isFinite(Number(value));
                        })
                    );

                const guidedMeasurementTypeLabels = {
                    rf: "RF",
                    electric: "Electric",
                    magnetic: "Magnetic"
                };

                const guidedMeasuredTypesLabel = guidedMeasurementTypes.length
                    ? guidedMeasurementTypes
                        .map(type => guidedMeasurementTypeLabels[type])
                        .join(", ")
                    : "No readings yet";


                const renderLifestyleAreas = () => {
                    if (!zones.length) {
                        return `
            <p style="font-size:13px;color:#94a3b8;">
                No Lifestyle Areas added yet.
            </p>
        `;
                    }

                    const units =
                        window.getProjectUnits?.() ||
                        project?.units ||
                        "m";

                    const isFeet = ["ft", "feet", "foot", "imperial"].includes(
                        String(units).toLowerCase()
                    );

                    const heightUnit = isFeet ? "ft" : "m";
                    const isGuided = workflowType === "guided_measurement";

                    const columns = isGuided
                        ? "minmax(0, 1fr) 75px 90px 75px 65px"
                        : "minmax(0, 1fr) 110px 125px";

                    return `
        <div style="
            display:grid;
            grid-template-columns:${columns};
            align-items:center;
            gap:8px;
            padding:0 0 10px;
            border-bottom:1px solid #e2e8f0;
            color:#64748b;
            font-size:10px;
            font-weight:600;
            text-transform:uppercase;
            letter-spacing:0.04em;
        ">
            <span>Lifestyle Area</span>
            <span style="text-align:right;">Time Spent</span>
            <span style="text-align:right;">Occupant Height</span>
            ${isGuided ? `
                <span style="text-align:right;">Measured</span>
                <span style="text-align:right;">Coverage</span>
            ` : ""}
        </div>

        ${zones.map(zone => {
                        const name = escapeHtml(
                            zone.lifestylePresetLabel ||
                            zone.name ||
                            zone.zoneType ||
                            "Lifestyle Area"
                        );

                        const hours =
                            zone.hours ??
                            zone.hoursPerDay;

                        const timeLabel =
                            hours !== null &&
                                hours !== undefined &&
                                hours !== "" &&
                                Number.isFinite(Number(hours))
                                ? `${Number(hours)} h/day`
                                : "Not confirmed";

                        const height = zone.occupantHeightM;

                        const heightLabel =
                            height !== null &&
                                height !== undefined &&
                                height !== "" &&
                                Number.isFinite(Number(height))
                                ? isFeet
                                    ? `${(Number(height) * 3.280839895).toFixed(2)} ft`
                                    : `${Number(height).toFixed(2)} m`
                                : "Not provided";

                        const zonePoints = Array.isArray(zone.measurementPoints)
                            ? zone.measurementPoints
                            : [];

                        const zoneMeasuredPoints = zonePoints.filter(
                            point => point.status === "measured"
                        );

                        const zoneCoverage = zonePoints.length
                            ? Math.round(
                                (zoneMeasuredPoints.length / zonePoints.length) * 100
                            )
                            : 0;

                        return `
                <div style="
                    display:grid;
                    grid-template-columns:${columns};
                    align-items:center;
                    gap:8px;
                    padding:13px 0;
                    border-bottom:1px solid #f1f5f9;
                    font-size:12px;
                ">
                    <span style="
                        color:#1e293b;
                        font-weight:600;
                        min-width:0;
                        overflow-wrap:anywhere;
                    ">
                        ${name}
                    </span>

                    <span style="
                        color:#475569;
                        text-align:right;
                        white-space:nowrap;
                    ">
                        ${timeLabel}
                    </span>

                    <span style="
                        color:#475569;
                        text-align:right;
                        white-space:nowrap;
                    ">
                        ${heightLabel}
                    </span>

                    ${isGuided ? `
                        <span style="
                            color:#17324d;
                            text-align:right;
                            white-space:nowrap;
                            font-weight:600;
                        ">
                            ${zoneMeasuredPoints.length}/${zonePoints.length}
                        </span>

                        <span style="
                            color:#087653;
                            text-align:right;
                            white-space:nowrap;
                            font-weight:700;
                        ">
                            ${zoneCoverage}%
                        </span>
                    ` : ""}
                </div>
            `;
                    }).join("")}
    `;
                };


                const currentUser = window.currentUser || {};

                // ACTIVE HOME PROJECT
                const activeProjectId =
                    project?.project_id ||
                    project?.id ||
                    null;

                // PROJECT-SPECIFIC ENTITLEMENT
                const entitlementMatchesProject =
                    activeProjectId !== null &&
                    window.homeSimpleReportProjectId !== null &&
                    window.homeSimpleReportProjectId !== undefined &&
                    String(activeProjectId) ===
                    String(window.homeSimpleReportProjectId);

                const simpleReportPurchased =
                    entitlementMatchesProject &&
                    window.homeSimpleReportPurchased === true;

                const simpleReportUsed =
                    entitlementMatchesProject &&
                    window.homeSimpleReportUsageStatus === "used";

                const simpleReportId =
                    entitlementMatchesProject
                        ? window.homeSimpleReportId || null
                        : null;

                const simpleReportProjectId =
                    activeProjectId;

                const simpleReportExpiresAt =
                    entitlementMatchesProject
                        ? window.homeSimpleReportExpiresAt || null
                        : null;

                const simpleReportExpiresDate = simpleReportExpiresAt
                    ? new Date(simpleReportExpiresAt)
                    : null;

                const simpleReportDaysRemaining =
                    simpleReportExpiresDate &&
                        !Number.isNaN(simpleReportExpiresDate.getTime())
                        ? Math.max(
                            0,
                            Math.ceil(
                                (
                                    simpleReportExpiresDate.getTime() -
                                    Date.now()
                                ) /
                                (1000 * 60 * 60 * 24)
                            )
                        )
                        : null;

                const simpleReportExpiryLabel =
                    simpleReportExpiresDate &&
                        !Number.isNaN(simpleReportExpiresDate.getTime())
                        ? simpleReportExpiresDate.toLocaleDateString()
                        : "Not available";

                const reportButtonLabel = simpleReportPurchased
                    ? (simpleReportUsed
                        ? "View Generated Property Report"
                        : "Generate My Simple Report")
                    : "Unlock Simple Report";

                const showSimpleReportUnlock =
                    workflowType === "simple_report";

                const guidedState =
                    project.homeMeasurementState?.status || "setup";

                const measurementPointCount = zones.reduce(
                    (total, zone) =>
                        total +
                        (
                            Array.isArray(zone.measurementPoints)
                                ? zone.measurementPoints.length
                                : 0
                        ),
                    0
                );

                const isGuided =
                    workflowType === "guided_measurement";

                const currentGuidedProjectId = String(
                    project.project_id ?? project.id ?? ""
                );

                const isGuidedSubscriptionActive =
                    window.homeMeasureMonthlyActive === true &&
                    String(window.homeMeasureMonthlyProjectId || "") ===
                    currentGuidedProjectId;

                const guidedNextPaymentDate = window.homeMeasureMonthlyNextPaymentAt
                    ? new Date(window.homeMeasureMonthlyNextPaymentAt)
                    : null;

                const guidedNextPaymentLabel =
                    guidedNextPaymentDate &&
                        !Number.isNaN(guidedNextPaymentDate.getTime())
                        ? guidedNextPaymentDate.toLocaleDateString()
                        : "Not available";

                const guidedCancelAtPeriodEnd =
                    window.homeMeasureMonthlyCancelAtPeriodEnd === true;

                const guidedBillingDateLabel = guidedCancelAtPeriodEnd
                    ? "Access ends"
                    : "Next payment";

                const measurementSection = isGuided
                    ? isGuidedSubscriptionActive
                        ? `
            <section style="
    border:1px solid #d5e5e9;
    border-radius:12px;
    padding:20px;
    background:#ffffff;
    margin-top:16px;
    box-shadow:0 2px 8px rgba(15,45,80,0.04);
">
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        margin-bottom:8px;
    ">
        <span style="
            display:flex;
            align-items:center;
            justify-content:center;
            width:26px;
            height:26px;
            border-radius:50%;
            background:#e6f5f2;
            color:#07856f;
            font-size:15px;
            font-weight:700;
            flex-shrink:0;
        ">✓</span>

        <h3 style="
            margin:0;
            font-size:16px;
            font-weight:650;
            color:#102f5e;
        ">
            Guided Measurement Active
        </h3>
    </div>

    <p style="
        margin:0 0 18px 36px;
        color:#64748b;
        font-size:12px;
        line-height:1.5;
    ">
        Guided Measurement is active for this Home Project.
    </p>

    <div style="
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:10px;
    margin-bottom:14px;
">
    <div style="
        padding:12px;
        border:1px solid #e5edf0;
        border-radius:9px;
        background:#f8fafc;
    ">
        <div style="font-size:11px;color:#64748b;">Project</div>
        <strong style="font-size:15px;color:#102f5e;">
            #${escapeHtml(currentGuidedProjectId)}
        </strong>
    </div>

    <div style="
        padding:12px;
        border:1px solid #e5edf0;
        border-radius:9px;
        background:#f8fafc;
    ">
        <div style="font-size:11px;color:#64748b;">Subscription</div>
       <strong
    id="homePropertyInsightsGuidedMonthlyPrice"
    style="font-size:15px;color:#102f5e;"
>
    Loading price...
</strong>
    </div>
</div>

<div style="
    padding:13px;
    border:1px solid #bde8d7;
    border-radius:9px;
    background:#f0fdf7;
    margin-bottom:14px;
">
    <div style="
        display:flex;
        align-items:center;
        gap:8px;
        margin-bottom:5px;
        color:#087f5b;
        font-size:13px;
        font-weight:700;
    ">
        ✓ Payment confirmed
    </div>

    <div style="font-size:12px;color:#475569;line-height:1.5;">
        <span id="homePropertyInsightsGuidedPaymentMessage">
    Subscription payment confirmed.
</span>
    </div>
</div>

<div style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    padding:11px 0;
    border-top:1px solid #edf2f5;
    font-size:12px;
">
    <span style="color:#64748b;">
        Paid through
    </span>
    <strong style="color:#102f5e;">
        ${escapeHtml(guidedNextPaymentLabel)}
    </strong>
</div>

<div style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    padding:11px 0;
    border-top:1px solid #edf2f5;
    font-size:12px;
">
    <span style="color:#64748b;">
        ${guidedBillingDateLabel}
    </span>
    <strong style="color:#102f5e;">
        ${escapeHtml(guidedNextPaymentLabel)}
    </strong>
</div>

    <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        padding:12px 0;
        border-top:1px solid #edf2f5;
        font-size:13px;
        color:#475569;
    ">
        <span>Configured measurement points</span>
        <strong style="color:#102f5e;font-size:14px;">
            ${measurementPointCount}
        </strong>
    </div>

    <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        padding:12px 0;
        border-top:1px solid #edf2f5;
        font-size:13px;
        color:#475569;
    ">
        <span>Workflow status</span>
        <strong style="color:#102f5e;font-size:13px;">
            ${escapeHtml(guidedState)}
        </strong>
    </div>

    <button
        type="button"
        id="homePropertyInsightsOpenGuided"
        style="
            width:100%;
            margin-top:14px;
            padding:13px 16px;
            border:0;
            border-radius:8px;
            background:#087f8c;
            color:#ffffff;
            font-size:13px;
            font-weight:600;
            cursor:pointer;
            transition:background 0.2s ease;
        "
    >
        Open Guided Measurement
    </button>
</section>
        `
                        : `
            <section style="
                border:1px solid #e2e8f0;
                border-radius:10px;
                padding:18px;
                background:#ffffff;
                margin-top:16px;
            ">
                <div style="
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:10px;
    margin-bottom:14px;
">
    <h3 style="
        margin:0;
        font-size:16px;
        color:#102f5e;
        font-weight:650;
    ">
        Guided Measurement
    </h3>

    <span style="
        padding:5px 9px;
        border-radius:20px;
        background:#fff7ed;
        color:#c2410c;
        font-size:11px;
        font-weight:600;
        white-space:nowrap;
    ">
        Not active
    </span>
</div>

<div style="
    padding:13px;
    margin-bottom:14px;
    border:1px solid #e5edf0;
    border-radius:9px;
    background:#f8fafc;
">
    <div style="font-size:11px;color:#64748b;margin-bottom:5px;">
        Monthly subscription
    </div>

    <strong
        id="homePropertyInsightsGuidedMonthlyPrice"
        style="font-size:20px;color:#102f5e;"
    >
        Loading price...
    </strong>
    <span style="font-size:12px;color:#64748b;"> / month</span>
</div>

               <div style="
    margin:0 0 16px;
">
    <div style="
        margin-bottom:10px;
        color:#102f5e;
        font-size:13px;
        font-weight:650;
    ">
        What you get
    </div>

    <div style="
        display:grid;
        gap:10px;
        font-size:12px;
        color:#475569;
        line-height:1.45;
    ">
        <div>✓ Guided physical EMF measurement workflow</div>
        <div>✓ Measurement points and coverage tracking</div>
        <div>✓ Record RF, electric and magnetic readings</div>
        <div>✓ Organised measurement records for your Home Project</div>
    </div>

    <p style="
        margin:14px 0 0;
        padding-top:12px;
        border-top:1px solid #edf2f5;
        color:#64748b;
        font-size:11px;
        line-height:1.5;
    ">
        Detailed exposure analysis and personalised recommendations
        are available separately with Deeper Understanding.
    </p>
</div>

                <button
                    type="button"
                    id="homePropertyInsightsGuidedUnlock"
                    style="
                        width:100%;
                        padding:12px 16px;
                        border:0;
                        border-radius:8px;
                        background:#087f8c;
                        color:#ffffff;
                        font-size:13px;
                        font-weight:600;
                        cursor:pointer;
                    "
                >
                    Activate Guided Measurement
                </button>

                <p style="
                    margin:10px 0 0;
                    color:#94a3b8;
                    font-size:11px;
                ">
                    Subscription access is linked to this Home Project.
Billed monthly until cancelled.
                </p>
            </section>
        `
                    : `
        <p style="
            margin:12px 0 0;
            color:#64748b;
            font-size:12px;
        ">
            Simple Report uses a modeled exposure assessment.
            Physical measurement coverage is not applicable.
        </p>
    `;

                if (workflowType === "not_selected") {

                    insightsContainer.innerHTML = `
                <div style="
                    padding:24px;
                    background:#ffffff;
                    border:1px solid #e2e8f0;
                    border-radius:10px;
                ">
                    Select a Home Project workflow to view
                    Property Insights.
                </div>
            `;

                } else {

                    insightsContainer.innerHTML = `
<!-- INITIAL HOME ASSESSMENT -->

<section style="
    display:grid;
    grid-template-columns:minmax(0, 1.5fr) repeat(3, minmax(85px, 0.48fr)) minmax(175px, 0.9fr);
    align-items:center;
    gap:0;
    padding:22px 24px;
    margin-bottom:16px;
    border:1px solid #0e7490;
    border-radius:14px;
    background:linear-gradient(110deg, #102f5e 0%, #075b70 52%, #07977f 100%);
    color:#ffffff;
    box-shadow:0 4px 14px rgba(15, 45, 80, 0.12);
">

    <!-- TITLE -->
    <div style="
        display:flex;
        align-items:center;
        gap:16px;
        padding-right:20px;
    ">
        <svg width="34" height="34" viewBox="0 0 24 24"
     fill="none" stroke="currentColor"
     stroke-width="1.7" stroke-linecap="round"
     stroke-linejoin="round" style="color:#ffffff;">
    <path d="m3 10 9-7 9 7"/>
    <path d="M5 9.5V21h14V9.5"/>
    <path d="M9 21v-7h6v7"/>
</svg>

        <div>
            <div style="
                font-size:21px;
                font-weight:750;
                line-height:1.25;
            ">
                Initial Home Assessment
            </div>

            <div style="
                margin-top:5px;
                color:#d5edf0;
                font-size:12px;
            ">
               ${projectName} · ${workflowType === "guided_measurement"
                            ? "Real physical measurements and measurement-based analysis of your property."
                            : "Simple, 3D modeled overview of your property."
                        }
            </div>
        </div>
    </div>

    <!-- FLOORS -->
    <div style="
        text-align:center;
        padding:4px 10px;
        border-left:1px solid rgba(255,255,255,0.3);
    ">
        <svg width="28" height="28" viewBox="0 0 24 24"
     fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round"
     stroke-linejoin="round" style="color:#ffffff;">
    <path d="m12 3 9 5-9 5-9-5 9-5Z"/>
    <path d="m3 12 9 5 9-5"/>
    <path d="m3 16 9 5 9-5"/>
</svg>
        <div style="font-size:25px;font-weight:750;">
            ${floors.length}
        </div>
        <div style="font-size:12px;color:#d5edf0;">
            Floors
        </div>
    </div>

    <!-- LIFESTYLE AREAS -->
    <div style="
        text-align:center;
        padding:4px 10px;
        border-left:1px solid rgba(255,255,255,0.3);
    ">
        <svg width="28" height="28" viewBox="0 0 24 24"
     fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round"
     stroke-linejoin="round" style="color:#ffffff;">
    <rect x="3" y="3" width="7" height="7" rx="1.2"/>
    <rect x="14" y="3" width="7" height="7" rx="1.2"/>
    <rect x="3" y="14" width="7" height="7" rx="1.2"/>
    <rect x="14" y="14" width="7" height="7" rx="1.2"/>
</svg>
        <div style="font-size:25px;font-weight:750;">
            ${zones.length}
        </div>
        <div style="font-size:12px;color:#d5edf0;">
            Lifestyle Areas
        </div>
    </div>

    <!-- EMF SOURCES -->
    <div style="
        text-align:center;
        padding:4px 10px;
        border-left:1px solid rgba(255,255,255,0.3);
    ">
        <svg width="28" height="28" viewBox="0 0 24 24"
     fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round"
     stroke-linejoin="round" style="color:#ffffff;">
    <path d="M12 18v3"/>
    <path d="m8 21 4-10 4 10"/>
    <path d="M9.5 17h5"/>
    <path d="M7.5 8.5a6.5 6.5 0 0 0 0 9"/>
    <path d="M16.5 8.5a6.5 6.5 0 0 1 0 9"/>
    <path d="M4.5 5.5a10.5 10.5 0 0 0 0 15"/>
    <path d="M19.5 5.5a10.5 10.5 0 0 1 0 15"/>
    <circle cx="12" cy="7" r="1.5"/>
</svg>
        <div style="font-size:25px;font-weight:750;">
            ${allSources.length}
        </div>
        <div style="font-size:12px;color:#d5edf0;">
            EMF Sources
        </div>
    </div>

    <!-- ASSESSMENT TYPE -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        padding:12px;
        margin-left:12px;
        border:1px solid rgba(255,255,255,0.65);
        border-radius:12px;
        background:#e9fff7;
        color:#123c46;
    ">
        <svg width="27" height="27" viewBox="0 0 24 24"
     fill="none" stroke="currentColor"
     stroke-width="1.8" stroke-linecap="round"
     stroke-linejoin="round" style="color:#059669;">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/>
    <path d="M14 2v6h6"/>
    <path d="M8 13h8"/>
    <path d="M8 17h8"/>
</svg>

        <div>
            <div style="
                font-size:10px;
                color:#64748b;
                font-weight:600;
            ">
                ASSESSMENT TYPE
            </div>

            <div style="
                margin-top:3px;
                font-size:12px;
                font-weight:750;
                line-height:1.3;
            ">
                ${escapeHtml(workflowLabel)}
            </div>
        </div>
    </div>

</section>



                <!-- MAIN TWO-COLUMN LAYOUT -->

                <div style="
                    display:grid;
                    grid-template-columns:
                        minmax(0, 1.15fr)
                        minmax(0, 0.85fr);
                    gap:16px;
                    align-items:start;
                ">

                    <!-- LEFT COLUMN -->

                    <div style="
                        display:flex;
                        flex-direction:column;
                        gap:16px;
                    ">

<!-- ASSESSMENT OVERVIEW -->

<section style="
    border:1px solid #dce7ed;
    border-radius:13px;
    padding:20px;
    background:linear-gradient(145deg,#ffffff 0%,#f8fbfd 100%);
    box-shadow:0 2px 8px rgba(15,45,80,0.04);
">

    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        margin-bottom:17px;
    ">
        <div style="
            width:34px;
            height:34px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:9px;
            background:#e8f5f2;
            color:#07856f;
        ">
            <svg width="20" height="20" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <path d="M14 2v6h6"/>
                <path d="M8 13h8"/>
                <path d="M8 17h8"/>
            </svg>
        </div>

        <h3 style="
            margin:0;
            font-size:16px;
            font-weight:700;
            color:#17324d;
        ">
            Assessment Overview
        </h3>
    </div>

    <!-- ASSESSMENT TYPE -->
    <div style="
        display:flex;
        align-items:center;
        justify-content:space-between;
        gap:12px;
        padding:12px 13px;
        margin-bottom:10px;
        border:1px solid #dceee9;
        border-radius:9px;
        background:#f0faf7;
    ">
        <span style="
            color:#526579;
            font-size:12px;
            font-weight:600;
        ">
            Assessment Type
        </span>

        <span style="
            display:inline-flex;
            align-items:center;
            padding:6px 11px;
            border-radius:20px;
            background:#d8f3e8;
            color:#087653;
            font-size:11px;
            font-weight:700;
            text-align:right;
        ">
            ${escapeHtml(workflowLabel)}
        </span>
    </div>

    <!-- PROPERTY STRUCTURE -->
    <div style="
        display:grid;
        grid-template-columns:1fr 1fr;
        gap:10px;
    ">

        <div style="
            display:flex;
            align-items:center;
            gap:11px;
            padding:13px;
            border:1px solid #e5edf2;
            border-radius:9px;
            background:#ffffff;
        ">
            <div style="
                width:36px;
                height:36px;
                flex-shrink:0;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:9px;
                background:#edf3fb;
                color:#285b91;
            ">
                <svg width="21" height="21" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor"
                     stroke-width="1.8" stroke-linecap="round"
                     stroke-linejoin="round">
                    <path d="m3 8 9-5 9 5-9 5-9-5Z"/>
                    <path d="m3 12 9 5 9-5"/>
                    <path d="m3 16 9 5 9-5"/>
                </svg>
            </div>

            <div>
                <div style="
                    color:#64788b;
                    font-size:11px;
                    font-weight:600;
                ">
                    Floors
                </div>
                <div style="
                    margin-top:3px;
                    color:#17324d;
                    font-size:21px;
                    font-weight:750;
                    line-height:1.1;
                ">
                    ${floors.length}
                </div>
            </div>
        </div>

        <div style="
            display:flex;
            align-items:center;
            gap:11px;
            padding:13px;
            border:1px solid #e5edf2;
            border-radius:9px;
            background:#ffffff;
        ">
            <div style="
                width:36px;
                height:36px;
                flex-shrink:0;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:9px;
                background:#e9f6f5;
                color:#078b83;
            ">
                <svg width="21" height="21" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor"
                     stroke-width="1.8" stroke-linecap="round"
                     stroke-linejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1.5"/>
                    <rect x="14" y="3" width="7" height="7" rx="1.5"/>
                    <rect x="3" y="14" width="7" height="7" rx="1.5"/>
                    <rect x="14" y="14" width="7" height="7" rx="1.5"/>
                </svg>
            </div>

            <div>
                <div style="
                    color:#64788b;
                    font-size:11px;
                    font-weight:600;
                ">
                    Lifestyle Areas
                </div>
                <div style="
                    margin-top:3px;
                    color:#17324d;
                    font-size:21px;
                    font-weight:750;
                    line-height:1.1;
                ">
                    ${zones.length}
                </div>
            </div>
        </div>

    </div>

    ${workflowType === "guided_measurement" ? `
        <!-- GUIDED MEASUREMENT METRICS -->
        <div style="
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:10px;
            margin-top:10px;
        ">
            <div style="
                padding:12px;
                border:1px solid #dceee9;
                border-radius:9px;
                background:#f0faf7;
            ">
                <div style="color:#64788b;font-size:11px;font-weight:600;">
                    Measurement Coverage
                </div>
                <div style="margin-top:5px;color:#087653;font-size:21px;font-weight:750;">
                    ${guidedCoveragePercent}%
                </div>
            </div>

            <div style="
                padding:12px;
                border:1px solid #e5edf2;
                border-radius:9px;
                background:#ffffff;
            ">
                <div style="color:#64788b;font-size:11px;font-weight:600;">
                    Measured Points
                </div>
                <div style="margin-top:5px;color:#17324d;font-size:21px;font-weight:750;">
                    ${guidedMeasuredPoints.length}/${guidedAllPoints.length}
                </div>
            </div>

            <div style="
                padding:12px;
                border:1px solid #e5edf2;
                border-radius:9px;
                background:#ffffff;
            ">
                <div style="color:#64788b;font-size:11px;font-weight:600;">
                    Measurement Types
                </div>
                <div style="margin-top:5px;color:#17324d;font-size:13px;font-weight:700;line-height:1.4;">
                    ${escapeHtml(guidedMeasuredTypesLabel)}
                </div>
            </div>
        </div>
    ` : ""}
</section>



                        <!-- LIFESTYLE AREAS -->


<section style="
    border:1px solid #dce7ed;
    border-radius:13px;
    padding:20px;
    background:#ffffff;
    box-shadow:0 2px 8px rgba(15,45,80,0.04);
">

    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        margin-bottom:16px;
    ">
        <div style="
            width:36px;
            height:36px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:9px;
            background:#e8f5f2;
            color:#07856f;
        ">
            <svg width="21" height="21" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M3 10.5 12 4l9 6.5"/>
                <path d="M5 9.5V20h14V9.5"/>
                <path d="M9 20v-6h6v6"/>
            </svg>
        </div>

        <div>
            <h3 style="
                margin:0;
                color:#17324d;
                font-size:16px;
                font-weight:700;
            ">
                Lifestyle Area Insights
            </h3>
            <p style="
                margin:3px 0 0;
                color:#64788b;
                font-size:11px;
            ">
                Occupancy time and reference height by area
            </p>
        </div>
    </div>

    ${renderLifestyleAreas()}

</section>


                        <!-- EMF SOURCES -->

<section style="
    border:1px solid #dce7ed;
    border-radius:13px;
    padding:20px;
    background:#ffffff;
    box-shadow:0 2px 8px rgba(15,45,80,0.04);
">

    <!-- SECTION HEADER -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        margin-bottom:18px;
    ">
        <div style="
            width:36px;
            height:36px;
            display:flex;
            align-items:center;
            justify-content:center;
            border-radius:9px;
            background:#e8f5f2;
            color:#07856f;
        ">
            <svg width="22" height="22" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M12 18v3"/>
                <path d="m8 21 4-10 4 10"/>
                <path d="M9.5 17h5"/>
                <path d="M7.5 8.5a6.5 6.5 0 0 0 0 9"/>
                <path d="M16.5 8.5a6.5 6.5 0 0 1 0 9"/>
                <path d="M4.5 5.5a10.5 10.5 0 0 0 0 15"/>
                <path d="M19.5 5.5a10.5 10.5 0 0 1 0 15"/>
                <circle cx="12" cy="7" r="1.5"/>
            </svg>
        </div>

        <div>
            <h3 style="
                margin:0;
                color:#17324d;
                font-size:16px;
                font-weight:700;
            ">
                EMF Sources
            </h3>
            <p style="
                margin:3px 0 0;
                color:#64788b;
                font-size:11px;
            ">
                Registered indoor and outdoor sources
            </p>
        </div>

        <span style="
            margin-left:auto;
            padding:5px 10px;
            border-radius:20px;
            background:#edf3fb;
            color:#285b91;
            font-size:11px;
            font-weight:700;
            white-space:nowrap;
        ">
            ${allSources.length} Total
        </span>
    </div>

    <!-- INDOOR SOURCES -->
    <div style="
        margin-bottom:16px;
        padding:12px;
        border:1px solid #d8e8f8;
        border-radius:10px;
        background:#f7faff;
    ">
        <div style="
            display:flex;
            align-items:center;
            gap:9px;
            margin-bottom:12px;
            padding:0 2px;
        ">
            <div style="
                width:27px;
                height:27px;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:7px;
                background:#dcecff;
                color:#2863a0;
            ">
                <svg width="17" height="17" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor"
                     stroke-width="1.8" stroke-linecap="round"
                     stroke-linejoin="round">
                    <path d="M3 10.5 12 4l9 6.5"/>
                    <path d="M5 9.5V20h14V9.5"/>
                </svg>
            </div>

            <strong style="
                color:#214f7c;
                font-size:13px;
            ">
                Indoor Sources
            </strong>

            <span style="
                margin-left:auto;
                color:#6483a3;
                font-size:11px;
            ">
                ${indoorSources.length} registered
            </span>
        </div>

        ${renderSourceRows(indoorSources, indoorTypes)}
    </div>

    <!-- OUTDOOR SOURCES -->
    <div style="
        padding:12px;
        border:1px solid #d5eee3;
        border-radius:10px;
        background:#f5fbf8;
    ">
        <div style="
            display:flex;
            align-items:center;
            gap:9px;
            margin-bottom:12px;
            padding:0 2px;
        ">
            <div style="
                width:27px;
                height:27px;
                display:flex;
                align-items:center;
                justify-content:center;
                border-radius:7px;
                background:#dcf4e8;
                color:#18845d;
            ">
                <svg width="17" height="17" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor"
                     stroke-width="1.8" stroke-linecap="round"
                     stroke-linejoin="round">
                    <path d="M12 3 5 21"/>
                    <path d="M12 3 19 21"/>
                    <path d="M8 13h8"/>
                    <path d="M6.5 17h11"/>
                    <path d="M4 7a11 11 0 0 1 16 0"/>
                    <path d="M7 10a7 7 0 0 1 10 0"/>
                </svg>
            </div>

            <strong style="
                color:#176b4d;
                font-size:13px;
            ">
                Outdoor Sources
            </strong>

            <span style="
                margin-left:auto;
                color:#5c967c;
                font-size:11px;
            ">
                ${outdoorSources.length} registered
            </span>
        </div>

        ${renderSourceRows(outdoorSources, outdoorTypes)}
    </div>

</section>

                    </div>


                    <!-- RIGHT COLUMN -->

                    <div style="
                        display:flex;
                        flex-direction:column;
                        gap:16px;
                    ">

                        <!-- PROPERTY PLAN -->

                        <section style="
                            border:1px solid #e2e8f0;
                            border-radius:10px;
                            padding:18px;
                            background:#ffffff;
                        ">
                            <h3 style="
                                margin:0 0 14px;
                                font-size:16px;
                            ">
                                Property Plan
                            </h3>

                            ${floorPlanPreviewHtml}

                            <p style="
                                margin:10px 0 0;
                                color:#64748b;
                                font-size:12px;
                            ">
                                ${escapeHtml(
                            firstFloor?.name || "Property Floor Plan"
                        )}
                            </p>

                            ${measurementSection}

                        </section>


                       ${showSimpleReportUnlock ? `
    <!-- SIMPLE PROPERTY REPORT CARD -->

    <section style="
    border:1px solid ${simpleReportPurchased ? "#a7e5ce" : "#cbdfea"};
    border-radius:14px;
    padding:20px;
    background:linear-gradient(
        145deg,
        ${simpleReportPurchased ? "#f3fcf7" : "#f7fbff"} 0%,
        #ffffff 100%
    );
    box-shadow:0 3px 12px rgba(15,45,80,0.06);
">

        <div style="
    display:flex;
    align-items:center;
    gap:11px;
    margin-bottom:18px;
">
    <div style="
        width:40px;
        height:40px;
        flex-shrink:0;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:10px;
        background:${simpleReportPurchased ? "#d9f4e8" : "#e5f1fb"};
        color:${simpleReportPurchased ? "#07845e" : "#2863a0"};
    ">
        <svg width="23" height="23" viewBox="0 0 24 24"
             fill="none" stroke="currentColor"
             stroke-width="1.8" stroke-linecap="round"
             stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <path d="M14 2v6h6"/>
            <path d="M8 13h8"/>
            <path d="M8 17h8"/>
        </svg>
    </div>

    <div>
        <h3 style="
            margin:0;
            color:#17324d;
            font-size:16px;
            font-weight:750;
        ">
            ${simpleReportPurchased
                                ? "Simple Property Report"
                                : "Unlock Simple Report"}
        </h3>

        <p style="
            margin:3px 0 0;
            color:#64788b;
            font-size:11px;
        ">
            ${simpleReportPurchased
                                ? "Your property report is ready"
                                : "Unlock your personalised property report"}
        </p>
    </div>

    ${simpleReportPurchased ? `
        <span style="
            margin-left:auto;
            padding:5px 9px;
            border-radius:20px;
            background:#dcfce7;
            color:#166534;
            font-size:10px;
            font-weight:700;
        ">
            PURCHASED
        </span>
    ` : ""}
</div>

        ${simpleReportPurchased ? `

            <!-- PURCHASED STATE -->

            <div style="
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:9px;
    margin-bottom:14px;
">

    <!-- PROJECT -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        padding:12px;
        border:1px solid #e1eee9;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#078b78;">
            <svg width="21" height="21" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M3 7h7l2 2h9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <path d="M3 7V5a2 2 0 0 1 2-2h5l2 2"/>
            </svg>
        </div>
        <div>
            <div style="font-size:11px;color:#64788b;">Project</div>
            <strong style="font-size:14px;color:#17324d;">
                #${escapeHtml(String(simpleReportProjectId || "—"))}
            </strong>
        </div>
    </div>

    <!-- REPORT -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        padding:12px;
        border:1px solid #e1eee9;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#078b78;">
            <svg width="21" height="21" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <path d="M14 2v6h6"/>
                <path d="M8 13h8"/>
                <path d="M8 17h5"/>
            </svg>
        </div>
        <div>
            <div style="font-size:11px;color:#64788b;">Report</div>
            <strong style="font-size:14px;color:#17324d;">
                #${escapeHtml(String(simpleReportId || "—"))}
            </strong>
        </div>
    </div>

    <!-- PHR ACCESS -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        padding:12px;
        border:1px solid #e1eee9;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#078b78;">
            <svg width="21" height="21" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="m12 3 9 5-9 5-9-5 9-5Z"/>
                <path d="m3 12 9 5 9-5"/>
                <path d="m3 16 9 5 9-5"/>
            </svg>
        </div>
        <div>
            <div style="font-size:11px;color:#64788b;">
                Property Health Record (PHR)
            </div>
            <strong style="font-size:13px;color:#087653;">
                ${simpleReportDaysRemaining !== null
                                    ? `${simpleReportDaysRemaining} days remaining`
                                    : "Not available"}
            </strong>
        </div>
    </div>

    <!-- EXPIRY -->
    <div style="
        display:flex;
        align-items:center;
        gap:10px;
        padding:12px;
        border:1px solid #e1eee9;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#078b78;">
            <svg width="21" height="21" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <rect x="3" y="5" width="18" height="16" rx="2"/>
                <path d="M16 3v4M8 3v4M3 11h18"/>
            </svg>
        </div>
        <div>
            <div style="font-size:11px;color:#64788b;">
                Access expires
            </div>
            <strong style="font-size:13px;color:#17324d;">
                ${escapeHtml(simpleReportExpiryLabel)}
            </strong>
        </div>
    </div>

</div>

            <div style="
    display:flex;
    align-items:center;
    gap:11px;
    padding:13px 14px;
    margin-bottom:16px;
    border:1px solid #b9ead2;
    border-radius:10px;
    background:linear-gradient(100deg,#e7f9ef,#f2fcf6);
">
    <div style="
        width:30px;
        height:30px;
        flex-shrink:0;
        display:flex;
        align-items:center;
        justify-content:center;
        border-radius:50%;
        background:#16a36a;
        color:#ffffff;
    ">
        <svg width="17" height="17" viewBox="0 0 24 24"
             fill="none" stroke="currentColor"
             stroke-width="2.5" stroke-linecap="round"
             stroke-linejoin="round">
            <path d="m5 12 4 4L19 6"/>
        </svg>
    </div>

    <div>
        <div style="
            color:#087653;
            font-size:13px;
            font-weight:750;
        ">
            Payment confirmed
        </div>
        <div style="
            margin-top:3px;
            color:#39745b;
            font-size:11px;
            line-height:1.45;
        ">
            Your payment has been received. No additional payment is required.
        </div>
    </div>
</div>

        ` : `
<!-- NOT PURCHASED STATE -->

<div style="
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:10px;
    margin-bottom:13px;
">
    <!-- PROPERTY OVERVIEW -->
    <div style="
        display:flex;
        align-items:flex-start;
        gap:10px;
        padding:12px;
        border:1px solid #dce8f1;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#2863a0;flex-shrink:0;">
            <svg width="22" height="22" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="m3 10 9-7 9 7"/>
                <path d="M5 9.5V21h14V9.5"/>
                <path d="M9 21v-7h6v7"/>
            </svg>
        </div>
        <div>
            <strong style="display:block;color:#173b5b;font-size:12px;">
                Property Overview
            </strong>
            <p style="margin:4px 0 0;color:#64788b;font-size:11px;line-height:1.4;">
                Floor plan, floors and Lifestyle Areas.
            </p>
        </div>
    </div>

    <!-- EMF SOURCES -->
    <div style="
        display:flex;
        align-items:flex-start;
        gap:10px;
        padding:12px;
        border:1px solid #dceee9;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#078b78;flex-shrink:0;">
            <svg width="22" height="22" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M12 18v3"/>
                <path d="m8 21 4-10 4 10"/>
                <path d="M7.5 8.5a6.5 6.5 0 0 0 0 9"/>
                <path d="M16.5 8.5a6.5 6.5 0 0 1 0 9"/>
                <circle cx="12" cy="7" r="1.5"/>
            </svg>
        </div>
        <div>
            <strong style="display:block;color:#173b5b;font-size:12px;">
                Indoor & Outdoor Sources
            </strong>
            <p style="margin:4px 0 0;color:#64788b;font-size:11px;line-height:1.4;">
                Overview of registered EMF sources.
            </p>
        </div>
    </div>

    <!-- ASSESSMENT METHOD -->
    <div style="
        display:flex;
        align-items:flex-start;
        gap:10px;
        padding:12px;
        border:1px solid #dce8f1;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#2863a0;flex-shrink:0;">
            <svg width="22" height="22" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M3 3v18h18"/>
                <path d="m7 14 4-4 4 3 5-7"/>
            </svg>
        </div>
        <div>
            <strong style="display:block;color:#173b5b;font-size:12px;">
                Assessment Method
            </strong>
            <p style="margin:4px 0 0;color:#64788b;font-size:11px;line-height:1.4;">
                3D modeled exposure assessment.
            </p>
        </div>
    </div>

    <!-- PDF REPORT -->
    <div style="
        display:flex;
        align-items:flex-start;
        gap:10px;
        padding:12px;
        border:1px solid #dceee9;
        border-radius:10px;
        background:#ffffff;
    ">
        <div style="color:#078b78;flex-shrink:0;">
            <svg width="22" height="22" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor"
                 stroke-width="1.8" stroke-linecap="round"
                 stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <path d="M14 2v6h6"/>
                <path d="M8 13h8"/>
                <path d="M8 17h5"/>
            </svg>
        </div>
        <div>
            <strong style="display:block;color:#173b5b;font-size:12px;">
                Personalised PDF Report
            </strong>
            <p style="margin:4px 0 0;color:#64788b;font-size:11px;line-height:1.4;">
                Downloadable Property Report.
            </p>
        </div>
    </div>

</div>

<div style="
    display:flex;
    align-items:center;
    gap:8px;
    padding:10px 12px;
    margin-bottom:14px;
    border-radius:8px;
    background:#f1f6fa;
    color:#526b80;
    font-size:11px;
    line-height:1.4;
">
    <svg width="17" height="17" viewBox="0 0 24 24"
         fill="none" stroke="currentColor"
         stroke-width="1.8" stroke-linecap="round"
         stroke-linejoin="round" style="flex-shrink:0;">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 11v5"/>
        <path d="M12 8h.01"/>
    </svg>
    No physical EMF measurements required.
</div>


        `}

        <button
            type="button"
            id="homePropertyInsightsUnlock"
           style="
    display:flex;
    align-items:center;
    justify-content:center;
    gap:9px;
    width:100%;
    min-height:46px;
    padding:12px 16px;
    border:1px solid #087f8c;
    border-radius:10px;
    background:linear-gradient(100deg,#087f8c,#079b89);
    color:#ffffff;
    font-size:13px;
    font-weight:750;
    letter-spacing:0.01em;
    cursor:pointer;
    box-shadow:0 3px 8px rgba(8,127,140,0.16);
"
        >
            ${reportButtonLabel}
        </button>

        ${!simpleReportPurchased ? `
            <p style="
                margin:9px 0 0;
                text-align:center;
                font-size:11px;
                color:#64748b;
            ">
                One-time purchase ·
                <span id="homePropertyInsightsPrice">
                    Loading price...
                </span>
                ·
                <a
                    href="dashboard.html#billing"
                    style="color:#087f8c;text-decoration:underline;"
                >
                    Read more...
                </a>
            </p>
        ` : ""}

    </section>
` : ""}

                    </div>

                </div>
            `;

                    // CONNECT TO THE EXISTING SIMPLE REPORT WORKSPACE

                    if (showSimpleReportUnlock) {

                        const unlockButton = insightsContainer.querySelector(
                            "#homePropertyInsightsUnlock"
                        );

                        unlockButton?.addEventListener("click", () => {

                            // 1. NOT PURCHASED — OPEN STRIPE CHECKOUT
                            if (!simpleReportPurchased) {
                                if (typeof window.buyPlan !== "function") {
                                    alert("Payment service is currently unavailable.");
                                    return;
                                }

                                window.buyPlan("home_simple_report");
                                return;
                            }

                            // 2. PURCHASED AND GENERATED — DOWNLOAD EXISTING PDF
                            const reportId = simpleReportId;

                            if (simpleReportUsed && reportId) {
                                const token = localStorage.getItem("token");

                                const apiBase =
                                    window.location.hostname === "localhost" ||
                                        window.location.hostname === "127.0.0.1"
                                        ? "http://127.0.0.1:8000"
                                        : "https://emf-insight.onrender.com";

                                fetch(
                                    `${apiBase}/reports/${encodeURIComponent(reportId)}/download`,
                                    {
                                        headers: {
                                            "Authorization": `Bearer ${token}`
                                        }
                                    }
                                )
                                    .then(response => {
                                        if (!response.ok) {
                                            throw new Error("Unable to download report.");
                                        }

                                        return response.blob();
                                    })
                                    .then(blob => {
                                        const pdfUrl = URL.createObjectURL(blob);
                                        window.open(pdfUrl, "_blank");
                                    })
                                    .catch(error => {
                                        console.error("[PROPERTY INSIGHTS] Download error:", error);

                                        document.getElementById("homeSimpleReportDownloadErrorModal")?.remove();

                                        const modal = document.createElement("div");
                                        modal.id = "homeSimpleReportDownloadErrorModal";

                                        modal.style.cssText = `
        position:fixed;
        inset:0;
        z-index:10000;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:20px;
        background:rgba(15,23,42,0.55);
    `;

                                        modal.innerHTML = `
        <div style="
            width:100%;
            max-width:420px;
            position:relative;
            padding:26px;
            background:#ffffff;
            border-radius:14px;
            box-shadow:0 20px 60px rgba(0,0,0,0.2);
            color:#334155;
            font-size:13px;
            line-height:1.6;
        ">
            <button
                type="button"
                id="homeSimpleReportDownloadErrorClose"
                aria-label="Close"
                style="
                    position:absolute;
                    top:12px;
                    right:14px;
                    border:0;
                    background:transparent;
                    color:#64748b;
                    font-size:23px;
                    cursor:pointer;
                "
            >×</button>

            <h3 style="
                margin:0 28px 14px 0;
                color:#164e63;
                font-size:19px;
            ">Unable to Download Report</h3>

            <p style="margin:0;">
                We couldn't download your Simple Property Report.
                Please try again.
            </p>

            <div style="text-align:right;margin-top:22px;">
                <button
                    type="button"
                    id="homeSimpleReportDownloadErrorGotIt"
                    style="
                        padding:10px 24px;
                        border:0;
                        border-radius:8px;
                        background:#087f8c;
                        color:#ffffff;
                        font-size:13px;
                        font-weight:700;
                        cursor:pointer;
                    "
                >Got it</button>
            </div>
        </div>
    `;

                                        document.body.appendChild(modal);

                                        const closeErrorModal = () => {
                                            document.removeEventListener("keydown", handleErrorModalKeydown);
                                            modal.remove();
                                        };

                                        const handleErrorModalKeydown = event => {
                                            if (event.key === "Escape") {
                                                event.preventDefault();
                                                closeErrorModal();
                                            }
                                        };

                                        document.addEventListener("keydown", handleErrorModalKeydown);

                                        modal.querySelector("#homeSimpleReportDownloadErrorClose")
                                            ?.addEventListener("click", closeErrorModal);

                                        modal.querySelector("#homeSimpleReportDownloadErrorGotIt")
                                            ?.addEventListener("click", closeErrorModal);

                                        modal.addEventListener("click", event => {
                                            if (event.target === modal) {
                                                closeErrorModal();
                                            }
                                        });
                                    });

                                return;
                            }

                            // 3. PURCHASED BUT NOT GENERATED — OPEN REPORT WORKSPACE
                            if (typeof window.HomeMeasurements?.start !== "function") {
                                console.error(
                                    "[PROPERTY INSIGHTS] Home Measurements unavailable."
                                );
                                return;
                            }

                            window.HomeMeasurements.start("report");
                        });

                        const priceElement = insightsContainer.querySelector(
                            "#homePropertyInsightsPrice"
                        );

                        const currency = String(
                            window.EMF_SELECTED_CURRENCY ||
                            localStorage.getItem("emf_selected_currency") ||
                            "EUR"
                        ).toUpperCase();

                        const region = currency === "USD" ? "US" : "EU";

                        const apiBase =
                            window.location.hostname === "localhost" ||
                                window.location.hostname === "127.0.0.1"
                                ? "http://127.0.0.1:8000"
                                : "https://emf-insight.onrender.com";

                        fetch(`${apiBase}/pricing`)
                            .then(response => {
                                if (!response.ok) {
                                    throw new Error("Unable to load pricing.");
                                }
                                return response.json();
                            })
                            .then(pricing => {
                                const product =
                                    pricing?.regions?.[region]?.products?.HOME_SIMPLE_REPORT;

                                if (
                                    !product ||
                                    !product.available ||
                                    !Number.isFinite(Number(product.price))
                                ) {
                                    throw new Error("Simple Report price unavailable.");
                                }

                                if (priceElement) {
                                    priceElement.textContent =
                                        new Intl.NumberFormat(undefined, {
                                            style: "currency",
                                            currency,
                                            minimumFractionDigits: 0,
                                            maximumFractionDigits: 2
                                        }).format(Number(product.price));
                                }
                            })
                            .catch(error => {
                                console.error("[PROPERTY INSIGHTS] Pricing error:", error);

                                if (priceElement) {
                                    priceElement.textContent = "Price unavailable";
                                }
                            });
                    }

                    // LOAD DYNAMIC GUIDED MEASUREMENT PRICING
                    if (isGuided) {
                        window.loadHomeWorkflowSelectionPricing?.();
                    }

                    // GUIDED MEASUREMENT — PROPERTY INSIGHTS ACTIONS

                    if (isGuided) {
                        const guidedUnlockButton = insightsContainer.querySelector(
                            "#homePropertyInsightsGuidedUnlock"
                        );

                        guidedUnlockButton?.addEventListener("click", async () => {
                            if (typeof window.buyPlan !== "function") {
                                alert("Payment service is currently unavailable.");
                                return;
                            }

                            guidedUnlockButton.disabled = true;

                            try {
                                await window.buyPlan("home_measure_monthly");
                            } finally {
                                guidedUnlockButton.disabled = false;
                            }
                        });

                        const openGuidedButton = insightsContainer.querySelector(
                            "#homePropertyInsightsOpenGuided"
                        );

                        openGuidedButton?.addEventListener("click", () => {
                            if (typeof window.HomeMeasurements?.start !== "function") {
                                console.error(
                                    "[PROPERTY INSIGHTS] Home Measurements unavailable."
                                );
                                return;
                            }

                            window.HomeMeasurements.start("guided");
                        });
                    }
                }
            }
        }


        // ==================================================
        // HISTORICAL MEASUREMENT CYCLE — READ ONLY
        // ==================================================

        if (activePage === "historicalCycle") {

            const historicalContainer = content.querySelector(
                "#homeHistoricalCycleContent"
            );

            const historical =
                window.HomeMeasurements?.selectedHistoricalCycle || null;

            if (!historicalContainer || !historical) {

                if (historicalContainer) {
                    historicalContainer.textContent =
                        "No historical Measurement Cycle selected.";
                }

            } else {

                const cycle = historical.cycle;


                const navigationContainer = content.querySelector(
                    "#homeHistoricalCycleNavigation"
                );

                if (navigationContainer) {
                    (async () => {
                        try {
                            const project = window.AppState?.project;
                            const projectId = project?.project_id || project?.id;
                            const token = localStorage.getItem("token");

                            if (!projectId || !token) {
                                throw new Error("Project ID or token missing.");
                            }

                            const apiBase =
                                window.location.hostname === "localhost" ||
                                    window.location.hostname === "127.0.0.1"
                                    ? "http://127.0.0.1:8000"
                                    : "https://emf-insight.onrender.com";

                            const response = await fetch(
                                `${apiBase} /project/${projectId}/measurement-cycles`,
                                {
                                    method: "GET",
                                    headers: {
                                        "Authorization": `Bearer ${token}`
                                    },
                                    cache: "no-store"
                                }
                            );

                            if (!response.ok) {
                                throw new Error(`Cycles API returned ${response.status}`);
                            }

                            const data = await response.json();

                            const cycles = (data.cycles || [])
                                .filter(item =>
                                    item.cycle_status === "completed" &&
                                    item.cycle_id
                                )
                                .sort((a, b) =>
                                    Number(b.cycle_number) - Number(a.cycle_number)
                                );

                            navigationContainer.innerHTML = `
    <label for="homeHistoricalCycleSelect"
        style="
            display:block;
            margin-bottom:5px;
            font-size:11px;
            font-weight:700;
            color:#334155;
        ">
        SELECT HISTORICAL CYCLE
    </label>

    <select id="homeHistoricalCycleSelect"
        style="
            width:100%;
            padding:8px 10px;
            margin-bottom:9px;
            border:1px solid #cbd5e1;
            border-radius:8px;
            background:#fff;
            font-size:12px;
        ">
        ${cycles.map(item => `
            <option value="${Number(item.cycle_id)}"
                ${Number(item.cycle_id) === Number(cycle.cycle_id) ? "selected" : ""}>
                Cycle #${Number(item.cycle_number)}
            </option>
        `).join("")}
    </select>

    <div style="
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:5px;
        padding:9px 7px;
        margin-bottom:9px;
        border:1px solid #dbeafe;
        border-radius:10px;
        background:#eff6ff;
        text-align:center;
    ">
        <div style="min-width:0;">
            <div style="font-size:12px;font-weight:700;color:#1e293b;">
                ↻ Cycle #${cycle.cycle_number}
            </div>
            <div style="font-size:9px;color:#64748b;margin-top:3px;">
                Measurement Cycle
            </div>
        </div>

        <div style="
            min-width:0;
            border-left:1px solid #dbeafe;
            border-right:1px solid #dbeafe;
        ">
            <div style="font-size:12px;font-weight:700;color:#15803d;">
                ✓ ${escapeHtml(cycle.cycle_status)}
            </div>
            <div style="font-size:9px;color:#64748b;margin-top:3px;">
                Status
            </div>
        </div>

        <div style="min-width:0;">
            <div style="font-size:12px;font-weight:700;color:#1e293b;">
                📅 ${formatHistoricalDate(cycle.completed_at)}
            </div>
            <div style="font-size:9px;color:#64748b;margin-top:3px;">
                Completed on
            </div>
        </div>
    </div>

    <button type="button" id="homeHistoricalBackToPHR"
        style="
            display:block;
            width:100%;
            padding:9px 7px;
            margin-bottom:7px;
            border:1px solid #93c5fd;
            border-radius:8px;
            background:#eff6ff;
            color:#1d4ed8;
            font-size:12px;
            font-weight:700;
            cursor:pointer;
        ">
        ← Back to Property Health Record
    </button>

    <button type="button" id="homeHistoricalOpenActive"
        style="
            display:block;
            width:100%;
            padding:9px 7px;
            border:0;
            border-radius:8px;
            background:#059669;
            color:#fff;
            font-size:12px;
            font-weight:700;
            cursor:pointer;
        ">
        ◉ Open Active Measurement Cycle →
    </button>
`;

                            navigationContainer
                                .querySelector("#homeHistoricalCycleSelect")
                                ?.addEventListener("change", async event => {
                                    await openHistoricalMeasurementCycle(
                                        projectId,
                                        Number(event.target.value)
                                    );
                                });

                            // ČIA ĮTERPK DU NAUJUS MYGTUKŲ ĮVYKIUS

                            navigationContainer
                                .querySelector("#homeHistoricalBackToPHR")
                                ?.addEventListener("click", () => {
                                    window.HomeMeasurements.selectedHistoricalCycle = null;

                                    document.querySelector(".canvas-area")
                                        ?.classList.remove("historical-read-only");

                                    window.openPropertyHealthDashboard?.();
                                });

                            navigationContainer
                                .querySelector("#homeHistoricalOpenActive")
                                ?.addEventListener("click", () => {
                                    window.HomeMeasurements.selectedHistoricalCycle = null;

                                    window.HomeMeasurements.openWorkspace();
                                });

                        } catch (error) {
                            console.error("[HISTORICAL CYCLES]", error);
                            navigationContainer.textContent =
                                "Unable to load historical cycles.";
                        }

                    })();
                }

                const floors =
                    historical.cycle_data?.data?.floors || {};

                const formatHistoricalDate = value =>
                    value
                        ? new Date(value).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        })
                        : "—";


                const floorHtml = Object.values(floors).map(floor => {

                    const zones = Array.isArray(floor.zones)
                        ? floor.zones
                        : [];

                    const zoneHtml = zones.map(zone => {

                        const points = Array.isArray(zone.measurementPoints)
                            ? zone.measurementPoints
                            : [];

                        const measuredPoints = points.filter(
                            point => point.status === "measured"
                        );

                        const readingsHtml = points.map((point, index) => {

                            const readings = point.readings || {};

                            const readingsText = Object.entries(readings)
                                .map(([type, value]) =>
                                    `${type.toUpperCase()}: ${escapeHtml(String(value))}`
                                )
                                .join(" · ");

                            const isMeasured = point.status === "measured";

                            return `
                <div style="
                    display:grid;
                    grid-template-columns:16px 58px 72px minmax(0,1fr);
                    align-items:center;
                    gap:5px;
                    padding:4px 7px;
                    border-top:1px solid #e2e8f0;
                    font-size:11px;
                    line-height:1.3;
                ">
                    <span style="
                        color:${isMeasured ? "#16a34a" : "#94a3b8"};
                        font-weight:700;
                    ">
                        ${isMeasured ? "✓" : "○"}
                    </span>

                    <strong style="white-space:nowrap;">
                        Point ${index + 1}
                    </strong>

                    <span style="
                        color:${isMeasured ? "#15803d" : "#64748b"};
                        font-size:10px;
                        font-weight:600;
                    ">
                        ${isMeasured ? "Measured" : "Pending"}
                    </span>

                    <span style="
                        color:#475569;
                        min-width:0;
                        overflow-wrap:anywhere;
                    ">
                        ${readingsText || "No readings"}
                    </span>
                </div>
            `;
                        }).join("");

                        return `
            <section style="
                margin-top:7px;
                border:1px solid #e2e8f0;
                border-radius:9px;
                overflow:hidden;
                background:#fff;
            ">
                <div style="
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    gap:6px;
                    padding:8px 9px;
                    background:#f8fafc;
                ">
                    <strong style="font-size:12px;">
                        ${escapeHtml(
                            zone.lifestylePresetLabel ||
                            zone.zoneType ||
                            "Lifestyle Area"
                        )}
                    </strong>

                    <span style="
                        flex-shrink:0;
                        padding:2px 7px;
                        border-radius:12px;
                        background:#dcfce7;
                        color:#166534;
                        font-size:10px;
                        font-weight:700;
                    ">
                        ${measuredPoints.length}/${points.length}
                    </span>
                </div>

                ${readingsHtml}
            </section>
        `;

                    }).join("");

                    return `
        <section style="margin-bottom:12px;">
            <h2 style="
                margin:10px 0 5px;
                font-size:14px;
                font-weight:700;
            ">
                ${escapeHtml(floor.name || "Floor")}
            </h2>

            ${zoneHtml}
        </section>
    `;

                }).join("");


                historicalContainer.innerHTML = `
            ${floorHtml || "No historical floor data available."}
        `;
            }
        }

        // DEEPER UNDERSTANDING — ORIGINAL PURCHASE STATUS
        if (activePage === "deeperUnderstanding") {

            const purchaseStatus = content.querySelector(
                "#homeDeeperOriginalPurchaseStatus"
            );

            if (purchaseStatus) {
                purchaseStatus.textContent = "Loading purchase status...";
            }

            (async () => {

                try {

                    await window.refreshHomeReportEntitlement?.();

                    if (!purchaseStatus) return;

                    if (window.homeDeeperAnalysisPurchased === true) {

                        purchaseStatus.innerHTML = `
                    <div style="
                        font-size:16px;
                        font-weight:800;
                        color:#15803d;
                    ">
                        Paid · €49
                    </div>
                    <div style="
                        margin-top:5px;
                        font-size:12px;
                        color:#64748b;
                    ">
                        Original Deeper Understanding purchase
                    </div>
                `;

                    } else {

                        purchaseStatus.textContent =
                            "No original analysis purchase found.";

                    }

                } catch (err) {

                    console.error(
                        "DEEPER UNDERSTANDING PURCHASE STATUS FAILED:",
                        err
                    );

                    if (purchaseStatus) {
                        purchaseStatus.textContent =
                            "Unable to load purchase status.";
                    }

                }

            })();

            // LOAD DEEPER ANALYSIS HISTORY
            // LOAD FOLLOW-UP MEASUREMENT STATUS
            const repeatAnalysisContainer = content.querySelector(
                "#homeDeeperRepeatAnalysisSection"
            );

            if (repeatAnalysisContainer) {
                repeatAnalysisContainer.textContent =
                    "Loading Follow-up Measurement status...";
            }

            const historyContainer = content.querySelector(
                "#homeDeeperAnalysisHistory"
            );

            (async () => {

                try {

                    const project = window.AppState?.project;

                    const projectId =
                        project?.project_id ||
                        project?.id;

                    const token = localStorage.getItem("token");

                    if (!projectId || !token) {
                        throw new Error("Project ID or authentication token missing.");
                    }

                    const apiBase =
                        window.location.hostname === "localhost" ||
                            window.location.hostname === "127.0.0.1"
                            ? "http://127.0.0.1:8000"
                            : "https://emf-insight.onrender.com";

                    const response = await fetch(
                        `${apiBase}/project/${projectId}/deeper-analyses`,
                        {
                            method: "GET",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            },
                            cache: "no-store"
                        }
                    );

                    if (!response.ok) {
                        throw new Error(
                            `Unable to load analysis history: ${response.status}`
                        );
                    }

                    const data = await response.json();
                    const analyses = data.analyses || [];

                    if (!historyContainer) return;

                    if (!analyses.length) {
                        historyContainer.textContent =
                            "No saved analyses found.";
                        return;
                    }

                    historyContainer.innerHTML = analyses.map(item => {

                        const createdAt = item.created_at
                            ? new Date(item.created_at).toLocaleDateString()
                            : "Date unavailable";

                        return `
                <div style="
                    padding:12px 0;
                    border-bottom:1px solid #e2e8f0;
                ">
                    <div style="
                        font-weight:700;
                        color:#1e293b;
                    ">
                        Analysis #${Number(item.analysis_id)}
                    </div>

                    <div style="
                        margin-top:5px;
                        font-size:12px;
                        color:#64748b;
                    ">
                        Cycle ${Number(item.measurement_cycle_number || 0)}
                        · Coverage ${Number(item.coverage_percent || 0)}%
                        · ${escapeHtml(createdAt)}
                    </div>

                    <button
    type="button"
    class="homeDeeperHistoryOpenReport"
    data-analysis-id="${Number(item.analysis_id)}"
    style="
        margin-top:10px;
        padding:8px 12px;
        border:0;
        border-radius:7px;
        background:#087f8c;
        color:#ffffff;
        font-size:12px;
        font-weight:700;
        cursor:pointer;
    "
>
    ↗ Open Report
</button>
                </div>
            `;

                    }).join("");

                } catch (err) {

                    console.error(
                        "DEEPER ANALYSIS HISTORY LOAD FAILED:",
                        err
                    );

                    if (historyContainer) {
                        historyContainer.textContent =
                            "Unable to load analysis history.";
                    }

                }

            })();

            // LOAD FOLLOW-UP MEASUREMENT DATA
            (async () => {

                try {
                    const project = window.AppState?.project;

                    const projectId =
                        project?.project_id ||
                        project?.id;

                    const token = localStorage.getItem("token");

                    if (!projectId || !token) {
                        throw new Error(
                            "Project ID or authentication token missing."
                        );
                    }

                    const apiBase =
                        window.location.hostname === "localhost" ||
                            window.location.hostname === "127.0.0.1"
                            ? "http://127.0.0.1:8000"
                            : "https://emf-insight.onrender.com";

                    const headers = {
                        "Authorization": `Bearer ${token}`
                    };

                    const [cyclesResponse, analysesResponse] =
                        await Promise.all([
                            fetch(
                                `${apiBase}/project/${projectId}/measurement-cycles`,
                                { method: "GET", headers, cache: "no-store" }
                            ),
                            fetch(
                                `${apiBase}/project/${projectId}/deeper-analyses`,
                                { method: "GET", headers, cache: "no-store" }
                            )
                        ]);

                    if (!cyclesResponse.ok || !analysesResponse.ok) {
                        throw new Error(
                            "Unable to load Follow-up Measurement data."
                        );
                    }

                    const cyclesData = await cyclesResponse.json();
                    const analysesData = await analysesResponse.json();

                    const cycles = cyclesData.cycles || [];
                    const analyses = analysesData.analyses || [];

                    const firstAnalysis = analyses.find(
                        item => item.credit_used === "home_deeper_first"
                    );

                    if (!firstAnalysis) {
                        repeatAnalysisContainer.textContent =
                            "Complete your first Deeper Understanding analysis before starting a Follow-up Measurement.";
                        return;
                    }

                    window.homeDeeperFirstAnalysisId =
                        Number(firstAnalysis.analysis_id);

                    const usedCycleIds = new Set(
                        analyses
                            .map(item => Number(item.measurement_cycle_id))
                            .filter(Boolean)
                    );

                    const followUpCycles = cycles.filter(
                        cycle =>
                            Number(cycle.cycle_number) >
                            Number(firstAnalysis.measurement_cycle_number || 0)
                    );

                    const activeCycle = followUpCycles.find(
                        cycle => cycle.cycle_status === "in_progress"
                    );

                    const readyCycle = followUpCycles.find(
                        cycle =>
                            cycle.cycle_status === "completed" &&
                            cycle.completion?.eligible === true &&
                            !usedCycleIds.has(Number(cycle.cycle_id))
                    );

                    const nextCycleNumber = Math.max(
                        Number(firstAnalysis.measurement_cycle_number || 0),
                        ...followUpCycles.map(cycle => Number(cycle.cycle_number || 0))
                    ) + 1;

                    if (activeCycle) {

                        const coverage = Number(
                            activeCycle.completion?.overall_percent || 0
                        );

                        repeatAnalysisContainer.innerHTML = `
        <div style="
            padding:18px;
            border:1px solid #bfdbfe;
            border-radius:12px;
            background:#eff6ff;
        ">
            <div style="
                font-size:12px;
                font-weight:700;
                color:#1d4ed8;
                letter-spacing:0.4px;
            ">
                FOLLOW-UP MEASUREMENT IN PROGRESS
            </div>

            <h3 style="
                margin:12px 0 8px;
                font-size:17px;
                color:#1e293b;
            ">
                Measurement Cycle ${activeCycle.cycle_number}
            </h3>

            <p style="
                margin:0 0 14px;
                font-size:13px;
                line-height:1.6;
                color:#64748b;
            ">
                Continue your measurements to assess whether
                your environment has improved. Your previous
                Deeper Understanding analysis remains unchanged.
            </p>

            <div style="
                padding:14px;
                border-radius:9px;
                background:#ffffff;
                border:1px solid #bfdbfe;
            ">
                <div style="
                    font-size:11px;
                    color:#64748b;
                    font-weight:700;
                ">
                    MEASUREMENT PROGRESS
                </div>

                <div style="
                    margin-top:7px;
                    font-size:22px;
                    font-weight:700;
                    color:#1d4ed8;
                ">
                    ${coverage.toFixed(0)}%
                </div>
            </div>

            <div style="
    margin-top:8px;
    font-size:11px;
    line-height:1.4;
    color:#64748b;
">
    Required: ≥ 60% overall and ≥ 50% per area
</div>
            <button
                type="button"
                id="homeContinueFollowUpMeasurement"
                style="
                    width:100%;
                    margin-top:12px;
                    padding:13px;
                    border:0;
                    border-radius:9px;
                    background:#087f8c;
                    color:#ffffff;
                    font-weight:700;
                    cursor:pointer;
                "
            >
                Continue Follow-up Measurement →
            </button>

            <p style="
                margin:10px 0 0;
                text-align:center;
                font-size:11px;
                line-height:1.5;
                color:#64748b;
            ">
                Follow-up Analysis (€29) will become available
                after the required measurements are completed.
            </p>
        </div>
    `;

                        repeatAnalysisContainer
                            .querySelector("#homeContinueFollowUpMeasurement")
                            ?.addEventListener("click", async (event) => {

                                const button = event.currentTarget;

                                if (button.disabled) return;

                                button.disabled = true;
                                button.textContent = "Opening Measurement Cycle...";

                                const cycleReady = await ensureActiveMeasurementCycle();

                                if (!cycleReady) {
                                    button.disabled = false;
                                    button.textContent =
                                        "Continue Follow-up Measurement →";

                                    alert(
                                        "Unable to continue Follow-up Measurement. Please try again."
                                    );
                                    return;
                                }

                                showPage("guided");
                            });

                    } else if (readyCycle) {


                        const coverage = Number(
                            readyCycle.completion.overall_percent
                        );

                        repeatAnalysisContainer.innerHTML = `
        <div style="
            margin-top:20px;
            padding:18px;
            border:1px solid #bbf7d0;
            border-radius:10px;
            background:#f0fdf4;
        ">
            <div style="
                font-size:12px;
                font-weight:700;
                color:#15803d;
            ">
                3. Ready for analysis
            </div>

            <h3 style="
                margin:10px 0 6px;
                font-size:16px;
                color:#1e293b;
            ">
                Your new measurements are complete
            </h3>

            <div style="
                margin:12px 0;
                font-size:24px;
                font-weight:700;
                color:#15803d;
            ">
                ${coverage}%
            </div>

            <p style="
                margin:0 0 14px;
                font-size:13px;
                color:#64748b;
            ">
                Your follow-up measurements meet the requirements
                for a new Deeper Understanding analysis.
            </p>

            <button
                type="button"
                id="homeGetFollowUpAnalysis"
                style="
                    width:100%;
                    padding:12px;
                    border:0;
                    border-radius:8px;
                    background:#087f8c;
                    color:white;
                    font-weight:700;
                    cursor:pointer;
                "
            >
                Get Follow-up Analysis · €29 →
            </button>
        </div>
    `;

                        repeatAnalysisContainer
                            .querySelector("#homeGetFollowUpAnalysis")
                            ?.addEventListener("click", () => {

                                if (typeof window.buyPlan !== "function") {
                                    alert("Payment service is currently unavailable.");
                                    return;
                                }

                                window.buyPlan("home_deeper_repeat");
                            });

                    } else if (
                        followUpCycles.every(cycle =>
                            usedCycleIds.has(Number(cycle.cycle_id))
                        )
                    ) {

                        repeatAnalysisContainer.innerHTML = `
        <div style="
            margin-top:20px;
            padding:18px;
            border:1px solid #e2e8f0;
            border-radius:10px;
            background:#f8fafc;
        ">
            <h3 style="
                margin:0 0 8px;
                font-size:17px;
                color:#1e293b;
            ">
                Follow-up Measurement
            </h3>

            <p style="
                margin:0 0 14px;
                font-size:13px;
                color:#64748b;
                line-height:1.5;
            ">
                Start a new Measurement Cycle to measure your
                property again and qualify for a Follow-up Analysis.
            </p>

            <button
                type="button"
                id="homeStartFollowUpMeasurement"
                style="
                    padding:11px 16px;
                    border:0;
                    border-radius:8px;
                    background:#087f8c;
                    color:#ffffff;
                    font-weight:700;
                    cursor:pointer;
                "
            >
                Start Follow-up Measurement →
            </button>
        </div>
    `;

                        const startButton = repeatAnalysisContainer.querySelector(
                            "#homeStartFollowUpMeasurement"
                        );

                        startButton?.addEventListener("click", async () => {

                            if (startButton.disabled) return;

                            startButton.disabled = true;
                            startButton.textContent = "Starting Measurement Cycle...";

                            const cycleReady = await ensureActiveMeasurementCycle();

                            if (!cycleReady) {
                                startButton.disabled = false;
                                startButton.textContent =
                                    "Start Follow-up Measurement →";

                                alert(
                                    "Unable to start Follow-up Measurement. Please try again."
                                );
                                return;
                            }

                            showPage("guided");
                        });
                    }

                    console.log("[HOME FOLLOW-UP STATUS]", {
                        firstAnalysisCycleId:
                            firstAnalysis.measurement_cycle_id,
                        activeCycle,
                        readyCycle,
                        followUpCycles
                    });

                } catch (error) {

                    console.error(
                        "[HOME FOLLOW-UP STATUS LOAD FAILED]",
                        error
                    );

                    repeatAnalysisContainer.textContent =
                        "Unable to load Follow-up Measurement status.";

                }

            })();

            content.querySelector("#homeDeeperModuleBack")
                ?.addEventListener("click", () => {
                    showPage("results");
                });
        }

        // OPEN SELECTED SAVED ANALYSIS — GET ONLY

        if (!content.dataset.homeDeeperHistoryListenerAttached) {
            content.addEventListener("click", async (event) => {

                const button = event.target.closest(
                    ".homeDeeperHistoryOpenReport"
                );

                if (!button) return;

                let analysisId = Number(button.dataset.analysisId || 0);

                const project = window.AppState?.project;
                const projectId = project?.project_id || project?.id;
                const token = localStorage.getItem("token");

                if (!projectId || !token) {
                    alert("Unable to identify the project or user session.");
                    return;
                }

                const apiBase =
                    window.location.hostname === "localhost" ||
                        window.location.hostname === "127.0.0.1"
                        ? "http://127.0.0.1:8000"
                        : "https://emf-insight.onrender.com";

                try {

                    button.disabled = true;
                    button.textContent = "Opening report...";

                    if (!analysisId) {

                        const historyResponse = await fetch(
                            `${apiBase}/project/${projectId}/deeper-analyses`,
                            {
                                method: "GET",
                                headers: {
                                    "Authorization": `Bearer ${token}`
                                },
                                cache: "no-store"
                            }
                        );

                        const historyData = await historyResponse.json();

                        if (!historyResponse.ok) {
                            throw new Error("Unable to load analysis history.");
                        }

                        const firstAnalysis = (historyData.analyses || []).find(
                            item => item.credit_used === "home_deeper_first"
                        );

                        analysisId = Number(firstAnalysis?.analysis_id || 0);

                        if (!analysisId) {
                            throw new Error("Original Deeper Understanding analysis not found.");
                        }

                        button.dataset.analysisId = String(analysisId);
                    }

                    const response = await fetch(
                        `${apiBase}/project/${projectId}/deeper-analysis/${analysisId}`,
                        {
                            method: "GET",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            },
                            cache: "no-store"
                        }
                    );

                    const reportData = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            reportData.detail?.message ||
                            reportData.detail ||
                            "Unable to load selected report."
                        );
                    }

                    if (!reportData.analysis) {
                        throw new Error("Report data is empty.");
                    }

                    window.homeDeeperSavedReport = reportData;

                    showPage("deeperReport");

                } catch (err) {

                    console.error(
                        "SAVED DEEPER REPORT OPEN FAILED:",
                        err
                    );

                    alert(err.message || "Unable to open report.");

                    button.disabled = false;
                    button.textContent = "↗ Open Report";
                }

            });

            content.dataset.homeDeeperHistoryListenerAttached = "true";
        }

        // OVERVIEW — CHOOSE MEASUREMENT METHOD
        content.querySelector("#homeOverviewChooseMethod")
            ?.addEventListener("click", () => {
                showPage("method");
            });

        // RENDER SAVED DEEPER UNDERSTANDING REPORT
        if (activePage === "deeperReport") {

            renderHomeDeeperReport(
                window.homeDeeperSavedReport
            );

            // BACK TO ANALYSIS HISTORY
            content.querySelector("#homeDeeperReportHistoryBack")
                ?.addEventListener("click", () => {
                    showPage("deeperUnderstanding");
                });

            // GENERATE PDF FROM SAVED ANALYSIS
            content.querySelector("#homeDeeperReportGeneratePDF")
                ?.addEventListener("click", async (event) => {

                    const button = event.currentTarget;

                    const reportData = window.homeDeeperSavedReport;

                    const project = window.AppState?.project;

                    const projectId =
                        project?.project_id ||
                        project?.id;

                    const analysisId = Number(
                        reportData?.analysis_id || 0
                    );

                    const token = localStorage.getItem("token");

                    if (!projectId || !analysisId) {
                        alert("Saved analysis information is missing.");
                        return;
                    }

                    if (!token) {
                        alert("Please log in again.");
                        return;
                    }

                    const apiBase =
                        window.location.hostname === "localhost" ||
                            window.location.hostname === "127.0.0.1"
                            ? "http://127.0.0.1:8000"
                            : "https://emf-insight.onrender.com";

                    const originalText = button.textContent;

                    button.disabled = true;
                    button.textContent = "Generating PDF...";

                    try {

                        const response = await fetch(
                            `${apiBase}/project/${projectId}/deeper-analysis/${analysisId}/pdf`,
                            {
                                method: "GET",
                                headers: {
                                    "Authorization": `Bearer ${token}`
                                },
                                cache: "no-store"
                            }
                        );

                        if (!response.ok) {
                            const errorData = await response.json().catch(() => ({}));

                            throw new Error(
                                errorData.detail ||
                                `PDF generation failed (${response.status}).`
                            );
                        }

                        const blob = await response.blob();

                        const url = URL.createObjectURL(blob);

                        const link = document.createElement("a");

                        link.href = url;
                        link.download =
                            `EMF_Insight_Deeper_Analysis_${analysisId}.pdf`;

                        document.body.appendChild(link);
                        link.click();
                        link.remove();

                        setTimeout(() => {
                            URL.revokeObjectURL(url);
                        }, 1000);

                    } catch (error) {

                        console.error(
                            "DEEPER ANALYSIS PDF ERROR:",
                            error
                        );

                        alert(error.message || "Could not generate PDF.");

                    } finally {

                        button.disabled = false;
                        button.textContent = originalText;

                    }
                });
        }

        // DEEPER REPORT NAVIGATION
        content.querySelector("#homeDeeperReportBack")
            ?.addEventListener("click", () => {
                showPage("deeperUnderstanding");
            });


        // DEEPER UNDERSTANDING — OPEN SAVED REPORT
        content.querySelector("#homeDeeperOpenReport")
            ?.addEventListener("click", async () => {

                const reportButton = content.querySelector(
                    "#homeDeeperOpenReport"
                );

                const project = window.AppState?.project;

                const projectId =
                    project?.project_id ||
                    project?.id;

                const reportContent = content.querySelector(
                    "#homeDeeperReportContent"
                );

                if (!projectId) {
                    alert("Home Property project ID not found.");
                    return;
                }

                const token = localStorage.getItem("token");

                if (!token) {
                    alert("Please log in again.");
                    return;
                }

                const apiBase =
                    window.location.hostname === "localhost" ||
                        window.location.hostname === "127.0.0.1"
                        ? "http://127.0.0.1:8000"
                        : "https://emf-insight.onrender.com";

                try {
                    reportButton.disabled = true;
                    reportButton.textContent = "Opening report...";

                    if (typeof window.refreshHomeReportEntitlement === "function") {
                        await window.refreshHomeReportEntitlement();
                    }

                    // 1. LOAD SAVED ANALYSES
                    const listResponse = await fetch(
                        `${apiBase}/project/${projectId}/deeper-analyses`,
                        {
                            method: "GET",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            },
                            cache: "no-store"
                        }
                    );

                    if (!listResponse.ok) {
                        throw new Error(
                            `Unable to load analyses: ${listResponse.status}`
                        );
                    }

                    const listData = await listResponse.json();
                    const analyses = listData.analyses || [];

                    if (!analyses.length) {
                        alert("No completed Deeper Understanding Report found.");
                        return;
                    }

                    // 2. SELECT LATEST SAVED ANALYSIS
                    const analysisId = analyses[0].analysis_id;

                    // 3. LOAD FULL SAVED ANALYSIS
                    const reportResponse = await fetch(
                        `${apiBase}/project/${projectId}/deeper-analysis/${analysisId}`,
                        {
                            method: "GET",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            },
                            cache: "no-store"
                        }
                    );

                    if (!reportResponse.ok) {
                        throw new Error(
                            `Unable to load report: ${reportResponse.status}`
                        );
                    }

                    const reportData = await reportResponse.json();

                    if (!reportData.analysis) {
                        throw new Error("Report data is empty.");
                    }

                    // 4. OPEN DEEPER REPORT PAGE
                    window.homeDeeperSavedReport = reportData;

                    showPage("deeperReport");

                } catch (error) {
                    console.error(
                        "[HOME DEEPER REPORT] Loading error:",
                        error
                    );

                    alert("Unable to open your Deeper Understanding Report.");

                } finally {
                    reportButton.disabled = false;
                    reportButton.textContent = "↗ Open Deeper Report";
                }
            });


        // RESULTS NAVIGATION
        content.querySelector("#homeResultsBack")
            ?.addEventListener("click", () => showPage("guided"));

        // DEEPER UNDERSTANDING — €49 CHECKOUT
        content.querySelector("#homeDeeperPurchase")
            ?.addEventListener("click", () => {
                if (typeof window.buyPlan !== "function") {
                    alert("Payment service is currently unavailable.");
                    return;
                }

                window.buyPlan("home_deeper_first");
            });

        // DEEPER UNDERSTANDING — €29 ADDITIONAL PURCHASE
        content.querySelector("#homeDeeperBuyAdditional")
            ?.addEventListener("click", () => {
                if (typeof window.buyPlan !== "function") {
                    alert("Payment service is currently unavailable.");
                    return;
                }

                window.buyPlan("home_deeper_repeat");
            });

        // DEEPER UNDERSTANDING — ADDITIONAL ANALYSIS INFO
        content.querySelector("#homeDeeperAdditionalInfo")
            ?.addEventListener("click", () => {

                document.getElementById("homeDeeperAdditionalInfoModal")?.remove();

                const modal = document.createElement("div");
                modal.id = "homeDeeperAdditionalInfoModal";

                modal.style.cssText = `
                    position:fixed;
                    inset:0;
                    z-index:10000;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    padding:20px;
                    background:rgba(15,23,42,0.55);
                `;

                modal.innerHTML = `
                    <div style="
                        width:100%;
                        max-width:520px;
                        max-height:85vh;
                        overflow-y:auto;
                        position:relative;
                        padding:26px;
                        background:#ffffff;
                        border-radius:14px;
                        box-shadow:0 20px 60px rgba(0,0,0,0.2);
                        color:#334155;
                        font-size:13px;
                        line-height:1.6;
                    ">
                        <button
                            type="button"
                            id="homeDeeperInfoClose"
                            style="
                                position:absolute;
                                top:12px;
                                right:14px;
                                border:0;
                                background:transparent;
                                color:#64748b;
                                font-size:23px;
                                cursor:pointer;
                            "
                        >×</button>

                        <h3 style="
                            margin:0 28px 18px 0;
                            color:#164e63;
                            font-size:19px;
                        ">Repeat Analysis – €29</h3>

                        <p><strong>Existing Property</strong></p>

                        <p>
                            Your first Deeper Understanding report gives you
                            a detailed assessment of your property's EMF environment.
                        </p>

                        <p>
                            Over time, you may make changes to your home to reduce
                            identified EMF exposure, such as:
                        </p>

                        <ul>
                            <li>Relocating or replacing electrical devices.</li>
                            <li>Changing your sleeping or working environment.</li>
                            <li>Installing EMF shielding materials or other protective solutions.</li>
                        </ul>

                        <p><strong>Want to see whether these changes made a difference?</strong></p>

                        <ol>
                            <li>Return to your existing Property project.</li>
                            <li>Start a new Guided Measurement Cycle.</li>
                            <li>Complete the required measurement coverage.</li>
                            <li>Finish your Measurement Cycle.</li>
                            <li>Purchase Repeat Analysis for €29.</li>
                        </ol>

                        <p>
                            Your new report will help you compare your latest
                            measurements with your previous assessment and
                            understand what has changed.
                        </p>

                        <p><strong>Important</strong></p>

                        <ul>
                            <li>€29 applies only to a repeat analysis of an existing Property project.</li>
                            <li>A new Property project requires a first analysis purchase of €49.</li>
                            <li>Additional measurements within the same cycle are free.</li>
                            <li>You do not need to purchase another report if you have not started and completed a new measurement cycle.</li>
                        </ul>

                        <div style="text-align:right;margin-top:22px;">
                            <button
                                type="button"
                                id="homeDeeperInfoGotIt"
                                style="
                                    padding:10px 24px;
                                    border:0;
                                    border-radius:8px;
                                    background:#087f8c;
                                    color:#ffffff;
                                    font-size:13px;
                                    font-weight:700;
                                    cursor:pointer;
                                "
                            >Got it</button>
                        </div>
                    </div>
                `;

                document.body.appendChild(modal);

                const closeInfoModal = () => {
                    document.removeEventListener("keydown", handleInfoKeydown);
                    modal.remove();
                };

                const handleInfoKeydown = event => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        closeInfoModal();
                    }
                };

                document.addEventListener("keydown", handleInfoKeydown);

                modal.querySelector("#homeDeeperInfoClose")
                    ?.addEventListener("click", closeInfoModal);

                modal.querySelector("#homeDeeperInfoGotIt")
                    ?.addEventListener("click", closeInfoModal);

                modal.addEventListener("click", event => {
                    if (event.target === modal) {
                        closeInfoModal();
                    }
                });
            });

        // SIMPLE PROPERTY REPORT — PRICING AND CHECKOUT
        if (activePage === "report") {
            const priceElement = content.querySelector(
                "#homeSimpleReportPrice"
            );
            const actionButton = content.querySelector(
                "#homeSimpleReportAction"
            );

            const statusElement = content.querySelector(
                "#homeSimpleReportStatus"
            );

            const isPurchased =
                window.homeSimpleReportPurchased === true ||
                window.homeSimpleReportUnlocked === true;

            const isUsed =
                window.homeSimpleReportUsageStatus === "used";

            const reportId =
                window.homeSimpleReportId || null;

            const daysRemaining =
                Number(window.homeSimpleReportDaysRemaining || 0);

            const currency = String(
                window.EMF_SELECTED_CURRENCY ||
                localStorage.getItem("emf_selected_currency") ||
                "EUR"
            ).toUpperCase();

            const region = currency === "USD" ? "US" : "EU";

            const apiBase =
                window.location.hostname === "localhost" ||
                    window.location.hostname === "127.0.0.1"
                    ? "http://127.0.0.1:8000"
                    : "https://emf-insight.onrender.com";

            console.log("[HOME SIMPLE REPORT] API BASE:", apiBase);

            if (actionButton) {
                actionButton.disabled = true;

                if (isPurchased && isUsed && reportId) {
                    actionButton.textContent = "Download Report";
                    actionButton.disabled = false;
                } else if (isPurchased) {
                    actionButton.textContent = "Generate My Simple Report";
                    actionButton.disabled = daysRemaining <= 0;
                } else {
                    actionButton.textContent = "Purchase Simple Report";
                }
            }

            if (statusElement && isPurchased) {
                statusElement.textContent =
                    `Property Health Record access: ${daysRemaining} days remaining`;
            }

            fetch(`${apiBase}/pricing`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Unable to load pricing.");
                    }
                    return response.json();
                })
                .then(pricing => {
                    const product =
                        pricing?.regions?.[region]?.products
                            ?.HOME_SIMPLE_REPORT;

                    if (
                        !product ||
                        !product.available ||
                        !Number.isFinite(Number(product.price))
                    ) {
                        throw new Error("Simple Report is unavailable.");
                    }

                    if (priceElement) {
                        priceElement.textContent =
                            new Intl.NumberFormat(undefined, {
                                style: "currency",
                                currency,
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 2
                            }).format(Number(product.price));
                    }

                    if (actionButton && !isPurchased) {
                        actionButton.disabled = false;
                    }
                })
                .catch(error => {
                    console.error(
                        "[HOME SIMPLE REPORT] Pricing error:",
                        error
                    );

                    if (priceElement) {
                        priceElement.textContent =
                            "Price temporarily unavailable";
                    }
                });

            actionButton?.addEventListener("click", () => {

                // 1. NOT PURCHASED — OPEN STRIPE CHECKOUT
                if (!isPurchased) {
                    if (typeof window.buyPlan !== "function") {
                        alert("Payment service is currently unavailable.");
                        return;
                    }

                    window.buyPlan("home_simple_report");
                    return;
                }

                // 2. PURCHASED AND NOT USED — GENERATE PDF
                if (!isUsed) {
                    if (daysRemaining <= 0) {
                        alert("Your report generation access has expired.");
                        return;
                    }

                    if (typeof window.generatePDF !== "function") {
                        alert("PDF generation is currently unavailable.");
                        return;
                    }

                    window.generatePDF("simple");
                    return;
                }

                // 3. ALREADY USED — DOWNLOAD EXISTING PDF
                if (isUsed && reportId) {
                    const token = localStorage.getItem("token");

                    fetch(
                        `${apiBase}/reports/${reportId}/download`,
                        {
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    )
                        .then(response => {
                            if (!response.ok) {
                                throw new Error("Unable to download report.");
                            }

                            return response.blob();
                        })
                        .then(blob => {
                            const pdfUrl = URL.createObjectURL(blob);
                            window.open(pdfUrl, "_blank");
                        })
                        .catch(error => {
                            console.error("[HOME SIMPLE REPORT] Download error:", error);
                            alert("Unable to download your report.");
                        });
                }
            });
        }
    }

    async function loadHomeDeeperAnalyses() {
        window.homeDeeperAnalyses = [];

        const project = window.AppState?.project;
        const projectId = project?.project_id || project?.id;
        const token = localStorage.getItem("token");

        if (!projectId || !token) return;

        const apiBase =
            window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1"
                ? "http://127.0.0.1:8000"
                : "https://emf-insight.onrender.com";

        try {
            const response = await fetch(
                `${apiBase}/project/${projectId}/deeper-analyses`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    },
                    cache: "no-store"
                }
            );

            if (!response.ok) {
                throw new Error(
                    `Failed to load Deeper Analyses: ${response.status}`
                );
            }

            const data = await response.json();

            window.homeDeeperAnalyses =
                Array.isArray(data.analyses)
                    ? data.analyses
                    : [];

            console.log(
                "[HOME DEEPER ANALYSES] Loaded:",
                window.homeDeeperAnalyses
            );

        } catch (error) {
            console.error(
                "[HOME DEEPER ANALYSES] Loading error:",
                error
            );
        }
    }

    function closeWorkspace() {
        const workspace = document.getElementById("homeMeasurementsWorkspace");

        if (workspace) {
            workspace.style.display = "none";
        }
    }


    async function start(initialPage = null) {
        if (window.AppMode?.current !== HOME_MODE) {
            console.warn(
                "[HOME MEASUREMENTS] Available only in Home Wellness mode."
            );
            return;
        }

        const floor = getHomeFloor();

        if (!floor?.image) {
            alert("Please upload a Floor Plan before starting measurements.");
            return;
        }

        const project = window.AppState?.project;

        await loadHomeDeeperAnalyses();

        if (project && !project.homeMeasurementState) {
            project.homeMeasurementState = {
                status: "setup",
                currentPointId: null
            };

            await saveHomeProject();
        }

        openWorkspace(initialPage);
    }


    function openWorkspace(initialPage = null) {
        if (window.AppMode?.current !== HOME_MODE) return;

        let workspace = document.getElementById("homeMeasurementsWorkspace");

        if (!workspace) {
            workspace = document.createElement("section");
            workspace.id = "homeMeasurementsWorkspace";
            workspace.className = "home-measurements-workspace";

            workspace.innerHTML = `
            <aside class="home-measurements-sidebar">
                <h2>Home Measurements</h2>

                <button type="button" data-home-measurements-page="overview">
                    Overview
                </button>

               <button type="button" data-home-measurements-page="method">
    Measurement Method
</button>

<button type="button" data-home-measurements-page="profile">
    Measurement Profile
</button>

<button type="button" data-home-measurements-page="guided">
    Guided Measurement
</button>

                <button type="button" data-home-measurements-page="results">
                    Results
                </button>

                <button type="button" data-home-measurements-page="report">
                    Property Health Report
                </button>

                <button type="button" id="homeMeasurementsExit">
                    Back to Home Wellness
                </button>
            </aside>

            <main class="home-measurements-main">
                <header>
                    <h1 id="homeMeasurementsPageTitle"></h1>
                    <p id="homeMeasurementsPageSubtitle"></p>
                </header>

                <div id="homeMeasurementsPageContent"></div>
            </main>
        `;

            document.body.appendChild(workspace);

            workspace.querySelectorAll("[data-home-measurements-page]")
                .forEach(button => {
                    button.addEventListener("click", () => {
                        showPage(button.dataset.homeMeasurementsPage);
                    });
                });

            workspace.querySelector("#homeMeasurementsExit")
                ?.addEventListener("click", closeWorkspace);
        }



        // Keep the legacy workspace as a hidden controller.
        workspace.style.display = "none";
        // Activate the main Canvas layout with the right panel.
        const canvasArea = document.querySelector(".canvas-area");

        canvasArea?.classList.add("home-guided-layout");

        if (initialPage === "historicalCycle") {
            canvasArea?.classList.add("historical-read-only");
        } else {
            canvasArea?.classList.remove("historical-read-only");
        }

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                resizeCanvasSafe?.();
                requestRender?.();


            });
        });

        const measurementState =
            window.AppState?.project?.homeMeasurementState?.status;

        if (initialPage === "historicalCycle") {
            showPage("historicalCycle");
        } else if (initialPage === "report") {
            showPage("report");
        } else if (initialPage === "propertyInsights") {
            showPage("propertyInsights");
        } else if (initialPage === "method") {
            showPage("method");
        } else if (initialPage === "guided") {
            showPage("guided");
        } else if (measurementState === "completed") {
            showPage("completed");
        } else if (
            measurementState === "guided" ||
            measurementState === "review"
        ) {
            showPage("guided");
        } else {
            showPage("method");
        }

        console.log("[HOME MEASUREMENTS] Setup opened in right panel");
    }

    // ==================================================
    // OPEN HISTORICAL MEASUREMENT CYCLE — READ ONLY
    // ==================================================

    async function openHistoricalMeasurementCycle(projectId, cycleId) {

        if (!projectId || !cycleId) {
            throw new Error(
                "Project ID and Measurement Cycle ID are required."
            );
        }

        // SWITCH TO HOME WELLNESS
        if (window.AppMode?.current !== HOME_MODE) {
            await window.setAppMode("home");
        }

        // LOAD PROJECT ONLY IF IT IS NOT ALREADY ACTIVE
        const currentProjectId =
            window.AppState?.project?.project_id ||
            window.AppState?.project?.id ||
            null;

        if (String(currentProjectId) !== String(projectId)) {

            const loaded = await window.loadProject(projectId);

            if (!loaded) {
                throw new Error("Home Wellness project could not be loaded.");
            }
        }

        // LOAD SELECTED HISTORICAL CYCLE SNAPSHOT
        const historicalData =
            await window.loadMeasurementCycleData(projectId, cycleId);

        if (
            historicalData?.read_only !== true ||
            Number(historicalData?.cycle?.cycle_id) !== Number(cycleId)
        ) {
            throw new Error("Invalid historical Measurement Cycle data.");
        }

        // KEEP HISTORICAL DATA SEPARATE FROM ACTIVE CYCLE
        window.HomeMeasurements.selectedHistoricalCycle =
            historicalData;

        // CLOSE HOME DASHBOARD
        window.myWellnessDashboardOpen = false;

        const dashboard = document.getElementById("myWellnessDashboard");

        if (dashboard) {
            dashboard.hidden = true;
            dashboard.style.display = "none";
        }

        window.updateWorkspaceUI?.();
        window.requestRender?.();
        // OPEN WORKSPACE DIRECTLY IN READ-ONLY HISTORICAL MODE
        openWorkspace("historicalCycle");

        const canvasArea = document.querySelector(".canvas-area");

        if (canvasArea) {
            canvasArea.classList.add("historical-read-only");
        }

        console.log(
            "[HISTORICAL MEASUREMENT CYCLE OPENED]",
            historicalData.cycle
        );

        return true;
    }

    async function saveHomeProject() {
        if (window.AppMode?.current !== HOME_MODE) {
            console.error("[HOME SAVE] Wrong mode");
            return false;
        }

        if (typeof window.saveProject !== "function") {
            console.error("[HOME SAVE] saveProject unavailable");
            return false;
        }

        console.time("[HOME SAVE DURATION]");

        console.log("[HOME SAVE] Started");

        const result = await window.saveProject();

        console.timeEnd("[HOME SAVE DURATION]");
        console.log("[HOME SAVE] Finished:", result);

        return result;
    }

    async function initializeActiveMeasurementCycleData() {
        const project = window.AppState?.project;

        if (
            !project ||
            !Array.isArray(project.floors) ||
            !project.activeMeasurementCycle
        ) {
            return false;
        }

        const lifestyleTypes = [
            "sleep",
            "rest",
            "relax",
            "work",
            "child",
            "bed",
            "work_area",
            "child_area"
        ];

        const floors = {};

        for (const floor of project.floors) {
            if (!floor?.id) return false;

            const { image, ...floorData } = floor;

            const zones = (floor.zones || []).map(zone => {
                const lifestyleType = zone.zoneType || zone.type;

                if (!lifestyleTypes.includes(lifestyleType)) {
                    return { ...zone };
                }

                return {
                    ...zone,
                    measurementPoints:
                        generateLifestyleMeasurementPoints(zone, floor)
                };
            });

            floors[String(floor.id)] = {
                ...floorData,
                zones
            };
        }

        const measurementProfile = project.homeMeasurementProfile;

        if (
            !measurementProfile ||
            !Array.isArray(measurementProfile.measurementTypes) ||
            measurementProfile.measurementTypes.length === 0
        ) {
            return false;
        }

        const payload = {
            schemaVersion: 1,
            homeMeasurementProfile: {
                ...measurementProfile,
                measurementTypes: [...measurementProfile.measurementTypes]
            },
            floors
        };

        const projectId = project.project_id || project.id;
        const token = localStorage.getItem("token");

        if (!projectId || !token) return false;

        const apiBase =
            window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1"
                ? "http://127.0.0.1:8000"
                : "https://emf-insight.onrender.com";

        try {
            const response = await fetch(
                `${apiBase}/project/${projectId}/measurement-cycles/active/data`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                }
            );

            if (!response.ok) {
                throw new Error(
                    `Cycle initialization failed: ${response.status} ${await response.text()}`
                );
            }

            await response.json();

            project.activeMeasurementCycleData = payload;

            console.log("[HOME CYCLE INITIALIZED]", {
                cycleId: project.activeMeasurementCycle.cycle_id,
                cycleNumber: project.activeMeasurementCycle.cycle_number,
                floors: Object.keys(floors).length
            });

            return true;

        } catch (error) {
            console.error("[HOME CYCLE INITIALIZATION FAILED]", error);
            return false;
        }
    }

    async function ensureActiveMeasurementCycle() {
        if (window.AppMode?.current !== HOME_MODE) {
            return false;
        }

        const project = window.AppState?.project;

        if (!project || !Array.isArray(project.floors)) {
            console.error("[HOME CYCLE START] Project unavailable");
            return false;
        }

        const projectId = project.project_id || project.id;
        const token = localStorage.getItem("token");

        if (!projectId || !token) {
            console.error("[HOME CYCLE START] Project ID or token missing");
            return false;
        }

        const apiBase =
            window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1"
                ? "http://127.0.0.1:8000"
                : "https://emf-insight.onrender.com";

        const headers = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        };

        try {
            // 1. CHECK EXISTING ACTIVE CYCLE
            const activeResponse = await fetch(
                `${apiBase}/project/${projectId}/measurement-cycles/active`,
                {
                    method: "GET",
                    headers
                }
            );

            if (!activeResponse.ok) {
                throw new Error(
                    `Active cycle check failed: ${activeResponse.status}`
                );
            }

            const activeResult = await activeResponse.json();

            let isNewCycle = false;

            let activeCycle = activeResult?.active_cycle || null;

            // 2. CREATE NEW CYCLE ONLY IF NONE EXISTS
            if (!activeCycle) {
                const createResponse = await fetch(
                    `${apiBase}/project/${projectId}/measurement-cycles`,
                    {
                        method: "POST",
                        headers
                    }
                );

                if (!createResponse.ok) {
                    const errorText = await createResponse.text();

                    throw new Error(
                        `Cycle creation failed: ${createResponse.status} ${errorText}`
                    );
                }

                activeCycle = await createResponse.json();

                isNewCycle = true;

                if (!activeCycle?.cycle_id) {
                    throw new Error("Created Measurement Cycle ID is missing");
                }

                console.log("[HOME CYCLE START] New cycle created", {
                    cycleId: activeCycle.cycle_id,
                    cycleNumber: activeCycle.cycle_number
                });
            } else {
                console.log("[HOME CYCLE START] Existing cycle restored", {
                    cycleId: activeCycle.cycle_id,
                    cycleNumber: activeCycle.cycle_number
                });
            }

            // 3. UPDATE FRONTEND STATE
            project.activeMeasurementCycle = activeCycle;

            // 4. INITIALIZE FIRST CYCLE OR RESTORE EXISTING SNAPSHOT

            if (isNewCycle && Number(activeCycle.cycle_number) === 1) {

                // FIRST CYCLE — INITIALIZE FROM HOME PROJECT

                const initialized =
                    await initializeActiveMeasurementCycleData();

                if (!initialized) {
                    throw new Error(
                        "Initial Measurement Cycle data could not be initialized"
                    );
                }

            } else {

                // FOLLOW-UP OR EXISTING CYCLE — RESTORE BACKEND SNAPSHOT

                const cycleDataResponse = await fetch(
                    `${apiBase}/project/${projectId}/measurement-cycles/active/data`,
                    {
                        method: "GET",
                        headers,
                        cache: "no-store"
                    }
                );

                if (!cycleDataResponse.ok) {
                    throw new Error(
                        `Measurement Cycle Data restoration failed: ${cycleDataResponse.status}`
                    );
                }

                const cycleDataResult =
                    await cycleDataResponse.json();

                const cycleSnapshot =
                    cycleDataResult?.cycle_data?.data;

                if (
                    !cycleSnapshot ||
                    typeof cycleSnapshot !== "object" ||
                    !cycleSnapshot.floors ||
                    typeof cycleSnapshot.floors !== "object"
                ) {
                    throw new Error(
                        "Measurement Cycle snapshot is missing or invalid"
                    );
                }

                project.activeMeasurementCycleData = cycleSnapshot;

                console.log("[HOME CYCLE SNAPSHOT RESTORED]", {
                    cycleId: activeCycle.cycle_id,
                    cycleNumber: activeCycle.cycle_number,
                    floors: Object.keys(cycleSnapshot.floors).length
                });
            }

            return true;

        } catch (error) {
            console.error("[HOME CYCLE START FAILED]", error);
            return false;
        }
    }


    async function saveActiveMeasurementCycleData() {
        if (window.AppMode?.current !== HOME_MODE) {
            return false;
        }

        const project = window.AppState?.project;

        if (!project || !Array.isArray(project.floors)) {
            console.error("[HOME CYCLE SAVE] Project floors unavailable");
            return false;
        }

        const projectId = project.project_id || project.id;

        if (!projectId) {
            console.error("[HOME CYCLE SAVE] Project ID unavailable");
            return false;
        }

        if (!project.activeMeasurementCycle) {
            console.warn("[HOME CYCLE SAVE] No active Measurement Cycle");
            return false;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            console.error("[HOME CYCLE SAVE] Authentication token unavailable");
            return false;
        }

        const apiBase =
            window.location.hostname === "localhost" ||
                window.location.hostname === "127.0.0.1"
                ? "http://127.0.0.1:8000"
                : "https://emf-insight.onrender.com";

        const floors = {};

        for (const floor of getHomeMeasurementFloors()) {
            if (!floor?.id) {
                console.error("[HOME CYCLE SAVE] Floor ID missing", floor);
                return false;
            }

            const { image, ...floorData } = floor;

            floors[String(floor.id)] = floorData;
        }

        const measurementProfile = project.homeMeasurementProfile;

        if (
            !measurementProfile ||
            !Array.isArray(measurementProfile.measurementTypes) ||
            measurementProfile.measurementTypes.length === 0
        ) {
            console.error(
                "[HOME CYCLE SAVE] Measurement profile is missing or invalid",
                measurementProfile
            );
            return false;
        }

        const payload = {
            schemaVersion: 1,
            homeMeasurementProfile: {
                ...measurementProfile,
                measurementTypes: [...measurementProfile.measurementTypes]
            },
            floors
        };

        try {
            const response = await fetch(
                `${apiBase}/project/${projectId}/measurement-cycles/active/data`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                }
            );

            if (!response.ok) {
                const errorText = await response.text();

                throw new Error(
                    `Cycle data save failed: ${response.status} ${errorText}`
                );
            }

            const result = await response.json();

            project.activeMeasurementCycleData = payload;

            console.log("[HOME CYCLE SAVE] Measurement Cycle data saved", {
                cycleId: project.activeMeasurementCycle.cycle_id,
                floors: Object.keys(floors).length,
                result
            });

            return true;

        } catch (error) {
            console.error("[HOME CYCLE SAVE FAILED]", error);
            return false;
        }
    }


    function getHomeMeasurementProfile() {
        const project = window.AppState?.project;
        if (!project) return null;

        if (!project.homeMeasurementProfile) {
            project.homeMeasurementProfile = {
                measurementTypes: ["rf"]
            };
        }

        return project.homeMeasurementProfile;
    }


    function saveHomeMeasurementProfile(measurementTypes) {
        if (window.AppMode?.current !== HOME_MODE) return false;

        const project = window.AppState?.project;
        if (!project) return false;

        const allowedTypes = ["rf", "electric", "magnetic"];

        const selectedTypes = [...new Set(
            (Array.isArray(measurementTypes) ? measurementTypes : [])
                .filter(type => allowedTypes.includes(type))
        )];

        if (!selectedTypes.length) return false;

        project.homeMeasurementProfile = {
            measurementTypes: selectedTypes
        };

        return saveHomeProject();
    }


    function generateRoomMeasurementPoints(room, count = 3) {
        if (!room || !Array.isArray(room.polygon) || room.polygon.length < 3) {
            return [];
        }

        // Point-in-polygon test: ray casting.
        function isInside(point, polygon) {
            let inside = false;

            for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
                const a = polygon[i];
                const b = polygon[j];

                const intersects =
                    ((a.y > point.y) !== (b.y > point.y)) &&
                    (point.x < (b.x - a.x) * (point.y - a.y) / ((b.y - a.y) || 1e-9) + a.x);

                if (intersects) inside = !inside;
            }

            return inside;
        }

        const xs = room.polygon.map(p => p.x);
        const ys = room.polygon.map(p => p.y);

        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const minY = Math.min(...ys);
        const maxY = Math.max(...ys);

        const candidates = [
            { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
            { x: minX + (maxX - minX) * 0.25, y: minY + (maxY - minY) * 0.25 },
            { x: minX + (maxX - minX) * 0.75, y: minY + (maxY - minY) * 0.25 },
            { x: minX + (maxX - minX) * 0.25, y: minY + (maxY - minY) * 0.75 },
            { x: minX + (maxX - minX) * 0.75, y: minY + (maxY - minY) * 0.75 }
        ];

        const valid = candidates.filter(point => isInside(point, room.polygon));

        return valid.slice(0, count).map((point, index) => ({
            id: `measurement_${room.id}_${index + 1}`,
            x: point.x,
            y: point.y,
            status: "pending",
            readings: {}
        }));
    }


    function generateLifestyleMeasurementPoints(zone, floor) {
        if (
            !zone ||
            !floor ||
            !Number.isFinite(Number(zone.x)) ||
            !Number.isFinite(Number(zone.y))
        ) {
            return [];
        }

        const scale = Number(floor.currentScale);
        const width = Number(zone.measurementZoneDimensions?.width);
        const depth = Number(zone.measurementZoneDimensions?.depth);

        if (
            !Number.isFinite(scale) || scale <= 0 ||
            !Number.isFinite(width) || width <= 0 ||
            !Number.isFinite(depth) || depth <= 0
        ) {
            return [];
        }

        const widthPx = width / scale;
        const depthPx = depth / scale;


        const presetKey =
            zone.lifestylePreset ||
            zone.lifestylePresetKey;


        const furnitureWidth = Number(zone.furnitureDimensions?.width);
        const furnitureDepth = Number(zone.furnitureDimensions?.depth);

        const isDoubleOrKing =
            presetKey === "double" || presetKey === "king";

        const hasFurnitureDimensions =
            Number.isFinite(furnitureWidth) &&
            furnitureWidth > 0 &&
            Number.isFinite(furnitureDepth) &&
            furnitureDepth > 0;

        const positions =
            isDoubleOrKing && hasFurnitureDimensions
                ? [
                    {
                        x: -(furnitureWidth * 0.38) / width,
                        y: -(furnitureDepth * 0.28) / depth
                    },
                    {
                        x: (furnitureWidth * 0.38) / width,
                        y: -(furnitureDepth * 0.28) / depth
                    },
                    {
                        x: 0,
                        y: (furnitureDepth * 0.15) / depth
                    }
                ]
                : [
                    { x: 0, y: 0 },
                    { x: -0.25, y: -0.25 },
                    { x: 0.25, y: -0.25 },
                    { x: -0.25, y: 0.25 },
                    { x: 0.25, y: 0.25 }
                ];

        const pointCount =
            zone.zoneType === "child" &&
                presetKey === "combined"
                ? 5
                : 3;

        return positions.slice(0, pointCount).map((position, index) => ({
            id: `measurement_${zone.id}_${index + 1}`,
            zoneId: zone.id,
            x: Number(zone.x) + widthPx * position.x,
            y: Number(zone.y) + depthPx * position.y,
            status: "pending",
            readings: {}
        }));
    }

    function getHomeMeasurementCompletion() {
        const project = window.AppState?.project;

        if (!project || !Array.isArray(project.floors)) {
            return {
                eligible: false,
                overallPercent: 0,
                measuredPoints: 0,
                totalPoints: 0,
                areas: []
            };
        }

        const lifestyleTypes = [
            "sleep",
            "rest",
            "relax",
            "work",
            "child",
            "bed",
            "work_area",
            "child_area"
        ];

        const areas = [];

        getHomeMeasurementFloors().forEach((floor, floorIndex) => {
            (floor.zones || []).forEach(zone => {
                const lifestyleType = zone.zoneType || zone.type;

                if (!lifestyleTypes.includes(lifestyleType)) return;

                const expectedPoints =
                    generateLifestyleMeasurementPoints(zone, floor);

                if (!expectedPoints.length) return;

                const existingPoints = Array.isArray(zone.measurementPoints)
                    ? zone.measurementPoints
                    : [];

                const existingById = new Map(
                    existingPoints.map(point => [point.id, point])
                );

                const measuredCount = expectedPoints.filter(point => {
                    const existing = existingById.get(point.id);

                    return existing?.status === "measured";
                }).length;

                const totalCount = expectedPoints.length;

                const percent = Math.round(
                    (measuredCount / totalCount) * 100
                );

                areas.push({
                    floorId: floor.id,
                    floorName: floor.name || `Floor ${floorIndex + 1}`,
                    zoneId: zone.id,
                    type: lifestyleType,
                    totalPoints: totalCount,
                    measuredPoints: measuredCount,
                    remainingPoints: totalCount - measuredCount,
                    percent,
                    eligible: percent >= 50
                });
            });
        });

        const totalPoints = areas.reduce(
            (sum, area) => sum + area.totalPoints,
            0
        );

        const measuredPoints = areas.reduce(
            (sum, area) => sum + area.measuredPoints,
            0
        );

        const overallPercent = totalPoints > 0
            ? Math.round((measuredPoints / totalPoints) * 100)
            : 0;

        const allAreasEligible =
            areas.length > 0 &&
            areas.every(area => area.eligible);

        return {
            eligible:
                overallPercent >= 60 &&
                allAreasEligible,
            overallPercent,
            measuredPoints,
            totalPoints,
            remainingPoints: totalPoints - measuredPoints,
            areas
        };
    }

    function openRoom(room) {
        if (window.AppMode?.current !== HOME_MODE) return;

        if (!room || !Array.isArray(room.polygon) || room.polygon.length < 3) {
            console.warn("[HOME MEASUREMENTS] Invalid room boundary.");
            return;
        }

        const floor = getHomeFloor();

        if (!floor?.image) {
            console.error("[HOME MEASUREMENTS] Floor plan image unavailable.");
            return;
        }

        if (!Array.isArray(room.grid)) {
            room.grid = [];
        }

        window.HomeMeasurements.activeRoom = room;

        const measurementPoints = generateRoomMeasurementPoints(room, 3);

        const content = document.getElementById("homeMeasurementsPageContent");
        if (!content) {
            console.error("[HOME MEASUREMENTS] Content container unavailable.");
            return;
        }

        const image = floor.image;
        const imageWidth = image.naturalWidth || image.width;
        const imageHeight = image.naturalHeight || image.height;

        const viewport = window.EMFViewport;

        if (!viewport || typeof viewport.worldPoint !== "function") {
            console.error("[HOME MEASUREMENTS] Viewport transform unavailable.");
            return;
        }

        const polygonPoints = room.polygon.map(point => viewport.worldPoint(point));

        const canvas = document.getElementById("canvas");
        const viewWidth = canvas?.width || viewport.drawWidth;
        const viewHeight = canvas?.height || viewport.drawHeight;

        content.innerHTML = `
        <section class="home-measurements-placeholder">
            <h2>${escapeHtml(room.name || room.code || "Selected room")}</h2>
            <p>Selected room for guided EMF measurements.</p>

            <div style="width:100%; overflow:auto;">
                <svg
                    id="homeMeasurementRoomPlan"
                    viewBox="0 0 ${viewWidth} ${viewHeight}"
                    role="img"
                    aria-label="Floor plan and selected room"
                    style="display:block; width:100%; max-height:65vh; background:#f8fafc; border:1px solid #d9e0e8; border-radius:8px;"
                >
                    <image
                        href="${image.src}"
                        x="${viewport.offsetX}"
                        y="${viewport.offsetY}"
                        width="${viewport.drawWidth}"
                        height="${viewport.drawHeight}"
                        preserveAspectRatio="none"
                    />

                    <polygon
                        points="${polygonPoints.map(point => `${point.x},${point.y}`).join(" ")}"
                        fill="rgba(37,99,235,0.15)"
                        stroke="#2563eb"
                        stroke-width="3"
                        stroke-linejoin="round"
                    />

                    ${measurementPoints.map((point, index) => `
    <g class="home-measurement-point" data-point-id="${point.id}">
        <circle
            cx="${viewport.worldPoint(point).x}"
            cy="${viewport.worldPoint(point).y}"
            r="14"
            fill="#ffffff"
            stroke="#2563eb"
            stroke-width="3"
        />
        <text
            x="${viewport.worldPoint(point).x}"
            y="${viewport.worldPoint(point).y}"
            text-anchor="middle"
            dominant-baseline="central"
            font-size="13"
            font-weight="700"
            fill="#1d4ed8"
        >${index + 1}</text>
    </g>
`).join("")}
                </svg>
            </div>

            <p>Room boundary displayed. Measurement-point setup is the next step.</p>

            <button type="button" id="homeMeasurementBackToRooms">
                Back to room list
            </button>
        </section>
    `;

        content.querySelector("#homeMeasurementBackToRooms")
            ?.addEventListener("click", () => showPage("guided"));

        console.log("[HOME MEASUREMENTS] Room plan displayed", {
            room: room.name || room.code || room.id,
            imageWidth,
            imageHeight,
            drawWidth: viewport.drawWidth,
            drawHeight: viewport.drawHeight,
            polygonPoints
        });
    }

    console.log("[HOME MEASUREMENTS] Reached export point");

    console.log("[HOME MEASUREMENTS] Export values", {
        start: typeof start,
        openWorkspace: typeof openWorkspace,
        showPage: typeof showPage,
        closeWorkspace: typeof closeWorkspace,
        openRoom: typeof openRoom,
        getHomeFloor: typeof getHomeFloor,
        getHomeRooms: typeof getHomeRooms,
        getRoomGridStats: typeof getRoomGridStats,
        saveHomeProject: typeof saveHomeProject
    });


    function openCanvasPoint(zoneId, pointId) {
        if (window.AppMode?.current !== HOME_MODE) return;

        if (window.homeMeasureMonthlyActive !== true) {
            console.log("[GUIDED] Measurement locked — subscription required.");
            return;
        }

        const floor = getHomeFloor();

        const zone = floor?.zones?.find(
            item => item.id === zoneId
        );

        if (!zone) return;

        const point = zone.measurementPoints?.find(
            item => item.id === pointId
        );

        const pointIndex = zone.measurementPoints.findIndex(
            item => item.id === pointId
        );

        const pointNumber = pointIndex + 1;

        if (!point) {
            console.warn("[HOME MEASUREMENTS] Measurement point not found.", {
                zoneId,
                pointId
            });
            return;
        }

        const profileTypes =
            window.AppState?.project
                ?.homeMeasurementProfile?.measurementTypes;

        if (!Array.isArray(profileTypes) || !profileTypes.length) {
            openWorkspace();
            showPage("profile");
            return;
        }

        const allowedTypes = ["rf", "electric", "magnetic"];

        const selectedTypes = profileTypes.filter(
            type => allowedTypes.includes(type)
        );

        if (!selectedTypes.length) {
            openWorkspace();
            showPage("profile");
            return;
        }

        document.getElementById("homeMeasurementPointModal")?.remove();

        const fields = {
            rf: {
                label: "RF – Wireless Radiation",
                unit: "µW/m²",
                icon: "⌁"
            },
            electric: {
                label: "Electric Fields",
                unit: "V/m",
                icon: "⚡"
            },
            magnetic: {
                label: "Magnetic Fields",
                unit: "nT",
                icon: "🧲"
            }
        };

        const readings = point.readings || {};

        const modal = document.createElement("div");
        modal.id = "homeMeasurementPointModal";

        modal.style.cssText = `
        position:fixed;
        inset:0;
        z-index:10000;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:12px;
        background:rgba(15,23,42,0.55);
    `;

        modal.innerHTML = `
        <div style="
            width:100%;
            max-width:440px;
            max-height:90vh;
            overflow-y:auto;
            padding:18px;
            background:#ffffff;
            border:1px solid #e2e8f0;
            border-radius:16px;
            box-shadow:0 12px 36px rgba(15,23,42,0.20);
            color:#172554;
            font-family:Arial,sans-serif;
            box-sizing:border-box;
        ">
            <div style="
                display:flex;
                justify-content:space-between;
                align-items:center;
                gap:10px;
            ">
                <h2 style="margin:0;font-size:19px;">
                    Measurement Point ${pointNumber}
                </h2>

                <button
                    type="button"
                    id="homeMeasurementPointClose"
                    style="
                        border:0;
                        background:none;
                        color:#64748b;
                        font-size:23px;
                        cursor:pointer;
                    "
                >×</button>
            </div>

            <p style="margin:8px 0 4px;font-size:14px;font-weight:700;">
                ${escapeHtml(
            zone.lifestylePresetLabel ||
            zone.name ||
            "Lifestyle Area"
        )}
            </p>

            <p style="margin:0 0 16px;color:#64748b;font-size:12px;">
                Enter the readings from your EMF meter.
            </p>

            <div style="display:flex;flex-direction:column;gap:10px;">
                ${selectedTypes.map(type => {
            const field = fields[type];

            return `
                        <label style="
                            display:flex;
                            align-items:center;
                            gap:10px;
                            padding:11px;
                            border:1px solid #dbe3ef;
                            border-radius:9px;
                            background:#f8fafc;
                        ">
                            <span style="width:25px;font-size:20px;text-align:center;">
                                ${field.icon}
                            </span>

                            <span style="
                                flex:1;
                                min-width:0;
                                font-size:13px;
                                font-weight:700;
                            ">
                                ${field.label}
                            </span>

                            <input
                                type="number"
                                min="0"
                                step="any"
                                inputmode="decimal"
                                data-reading-type="${type}"
                                value="${escapeHtml(readings[type] ?? "")}"
                                style="
                                    width:105px;
                                    padding:9px 7px;
                                    border:1px solid #cbd5e1;
                                    border-radius:7px;
                                    font-size:14px;
                                    box-sizing:border-box;
                                "
                            >

                            <span style="width:48px;color:#64748b;font-size:11px;">
                                ${field.unit}
                            </span>
                        </label>
                    `;
        }).join("")}
            </div>

            <div style="
                display:flex;
                justify-content:space-between;
                gap:8px;
                margin-top:18px;
                padding-top:12px;
                border-top:1px solid #e2e8f0;
            ">
                <button
                    type="button"
                    id="homeMeasurementCancel"
                    style="
                        padding:8px 15px;
                        border:1px solid #cbd5e1;
                        border-radius:8px;
                        background:#ffffff;
                        color:#64748b;
                        cursor:pointer;
                    "
                >Cancel</button>

                <button
                    type="button"
                    id="homeMeasurementSave"
                    style="
                        padding:9px 19px;
                        border:0;
                        border-radius:8px;
                        background:#2563eb;
                        color:#ffffff;
                        font-weight:700;
                        cursor:pointer;
                    "
                >Save Readings</button>
            </div>
        </div>
    `;

        document.body.appendChild(modal);

        const closeModal = () => {
            document.removeEventListener("keydown", handleKeydown);
            modal.remove();
        };

        const saveReadings = async () => {
            const newReadings = { ...readings };
            let enteredCount = 0;

            for (const type of selectedTypes) {
                const input = modal.querySelector(
                    `[data-reading-type="${type}"]`
                );

                const rawValue = input?.value.trim() ?? "";

                if (rawValue === "") {
                    newReadings[type] = null;
                    continue;
                }

                const value = Number(rawValue);

                if (!Number.isFinite(value) || value < 0) {
                    input?.focus();
                    alert("Please enter a valid non-negative reading.");
                    return;
                }

                newReadings[type] = value;
                enteredCount++;
            }

            point.readings = newReadings;

            point.measured = enteredCount === selectedTypes.length;

            point.status =
                enteredCount === 0
                    ? "pending"
                    : enteredCount === selectedTypes.length
                        ? "measured"
                        : "partial";

            // Lock Lifestyle Area after first successful measurement
            if (point.measured === true) {
                zone.measurementLocked = true;
            }

            await saveHomeProject();
            await saveActiveMeasurementCycleData();

            window.renderFrame?.();

            // Refresh Guided panel when the saved point belongs
            // to the currently active Lifestyle Area.
            const guidedState =
                window.HomeMeasurements?.guidedMeasurementState;

            if (guidedState?.zoneId === zoneId) {
                openGuidedLifestyleArea(zone, pointId);
            }

            console.log("[HOME MEASUREMENTS] Canvas readings saved", {
                zoneId,
                pointId,
                readings: point.readings,
                status: point.status
            });

            closeModal();
        };

        const handleKeydown = event => {
            if (event.key === "Escape") {
                event.preventDefault();
                closeModal();
            }

            if (event.key === "Enter" && !event.repeat) {
                event.preventDefault();
                saveReadings();
            }
        };

        document.addEventListener("keydown", handleKeydown);

        modal.querySelector("#homeMeasurementPointClose")
            ?.addEventListener("click", closeModal);

        modal.querySelector("#homeMeasurementCancel")
            ?.addEventListener("click", closeModal);

        modal.querySelector("#homeMeasurementSave")
            ?.addEventListener("click", saveReadings);

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal();
            }
        });

        console.log("[HOME MEASUREMENTS] Canvas measurement modal opened", {
            zoneId,
            pointId,
            selectedTypes
        });
    }


    window.HomeMeasurements = window.HomeMeasurements || {};
    window.HomeMeasurements.pointOpeners = new Map();

    function restoreWorkspace() {

        const project = window.AppState?.project;

        console.log("[RESTORE CHECK]", {
            appMode: window.AppMode?.current,
            workflow: project?.homeWorkflow?.type,
            status: project?.homeMeasurementState?.status,
            project: !!project
        });

        if (window.AppMode?.current !== HOME_MODE) return;
        if (!project) return;

        const workflowType =
            project.homeWorkflow?.type || "not_selected";

        const canvasArea =
            document.querySelector(".canvas-area");

        const guidedPanel =
            document.getElementById("homeGuidedRightPanel");

        // NO WORKFLOW SELECTED
        if (workflowType === "not_selected") {

            guidedPanel?.style && (
                guidedPanel.style.display = "none"
            );

            canvasArea?.classList.remove("home-guided-layout");
            canvasArea?.classList.remove("historical-read-only");

            console.log(
                "[HOME MEASUREMENTS] No workflow selected. Workspace not restored."
            );

            return;
        }

        // SIMPLE PROPERTY REPORT
        if (workflowType === "simple_report") {

            if (guidedPanel) {
                guidedPanel.style.display = "none";
            }

            canvasArea?.classList.remove("historical-read-only");
            loadHomeDeeperAnalyses().then(() => {

                if (
                    window.AppState?.project !== project ||
                    project.homeWorkflow?.type !== "simple_report"
                ) {
                    return;
                }

                openWorkspace("report");

                console.log(
                    "[HOME MEASUREMENTS] Simple Report restored."
                );
            }).catch(error => {
                console.error(
                    "[HOME MEASUREMENTS] Simple Report restore failed:",
                    error
                );
            });

            return;
        }

        // GUIDED MEASUREMENT
        if (workflowType !== "guided_measurement") {
            return;
        }

        // Restore the Guided Measurement right panel.
        if (guidedPanel) {
            guidedPanel.style.display = "";
        }

        const status =
            project.homeMeasurementState?.status;

        // NEW / NOT YET MEASURED HOME PROJECT
        if (!["setup", "guided", "review", "completed"].includes(status)) {

            canvasArea?.classList.add("home-guided-layout");
            canvasArea?.classList.remove("historical-read-only");

            console.log(
                "[HOME MEASUREMENTS] Initial Guided panel activated."
            );

            return;
        }

        // RESTORE EXISTING MEASUREMENT WORKSPACE
        loadHomeDeeperAnalyses().then(() => {

            if (
                window.AppState?.project !== project ||
                project.homeWorkflow?.type !== "guided_measurement"
            ) {
                return;
            }

            if (window.HomeMeasurements?.selectedHistoricalCycle) {

                canvasArea?.classList.add("home-guided-layout");
                canvasArea?.classList.add("historical-read-only");

                console.log(
                    "[HOME MEASUREMENTS] Historical cycle view preserved."
                );

                return;
            }

            openWorkspace();

            console.log("[HOME MEASUREMENTS] Guided workspace restored.", {
                status
            });

        }).catch(error => {
            console.error(
                "[HOME MEASUREMENTS] Guided workspace restore failed:",
                error
            );
        });
    }


    window.drawHomeGuidedActiveLifestyleArea = function () {
        const isHomeMode = window.AppMode?.current === "home";

        const isProfessionalHomeAssessment =
            window.AppMode?.current === "business" &&
            window.professionalAssessmentData?.assessment_mode === "existing_home";

        if (!isHomeMode && !isProfessionalHomeAssessment) return;

        const zone = window.HomeMeasurements?.activeLifestyleArea;
        if (!zone) return;

        const floor = getHomeFloor();
        const canvas = window.canvas;
        const viewport = window.EMFViewport;

        if (!floor || !canvas || !viewport?.worldPoint) return;

        const widthM = Number(zone.measurementZoneDimensions?.width);
        const depthM = Number(zone.measurementZoneDimensions?.depth);
        const scale = Number(floor.currentScale);

        if (!widthM || !depthM || !scale) return;

        const widthPx = widthM / scale;
        const depthPx = depthM / scale;

        const corners = [
            { x: zone.x - widthPx / 2, y: zone.y - depthPx / 2 },
            { x: zone.x + widthPx / 2, y: zone.y - depthPx / 2 },
            { x: zone.x + widthPx / 2, y: zone.y + depthPx / 2 },
            { x: zone.x - widthPx / 2, y: zone.y + depthPx / 2 }
        ];

        const screenCorners = corners.map(point =>
            viewport.worldPoint(point)
        );

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.save();

        ctx.beginPath();
        ctx.moveTo(screenCorners[0].x, screenCorners[0].y);

        screenCorners.slice(1).forEach(point => {
            ctx.lineTo(point.x, point.y);
        });

        ctx.closePath();

        ctx.fillStyle = "rgba(37, 99, 235, 0.18)";
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 4;

        ctx.fill();
        ctx.stroke();

        ctx.restore();
    };

    function renderHomeDeeperUnderstandingAccess() {

        const container = document.getElementById(
            "homeDeeperUnderstandingAccess"
        );

        if (!container) return;

        if (
            window.AppMode?.current !== HOME_MODE ||
            window.homeDeeperAnalysisPurchased !== true
        ) {
            container.innerHTML = "";
            return;
        }

        container.innerHTML = `
        <div style="
            padding:14px;
            margin:0 0 14px;
            border:1px solid #b8e1e5;
            border-radius:10px;
            background:#f0fafa;
        ">
            <div style="
                font-size:14px;
                font-weight:800;
                color:#164e63;
            ">
                ◈ Deeper Understanding
            </div>

            <div style="
                margin-top:5px;
                font-size:11px;
                color:#475569;
            ">
                Your purchased analysis and report history
            </div>

            <div style="
                margin-top:9px;
                font-size:12px;
                font-weight:800;
                color:#15803d;
            ">
                Paid · €49
            </div>

            <button
                type="button"
                id="homeOpenDeeperUnderstanding"
                style="
                    width:100%;
                    margin-top:11px;
                    padding:10px;
                    border:0;
                    border-radius:7px;
                    background:#087f8c;
                    color:#ffffff;
                    font-size:12px;
                    font-weight:700;
                    cursor:pointer;
                "
            >
                Open Deeper Understanding →
            </button>
        </div>
    `;

        container.querySelector("#homeOpenDeeperUnderstanding")
            ?.addEventListener("click", () => {
                showPage("deeperUnderstanding");
            });
    }

    function renderHomeMeasureSubscriptionAccess() {

        const container = document.getElementById(
            "homeMeasureSubscriptionAccess"
        );

        if (!container) return;

        if (
            window.AppMode?.current !== HOME_MODE ||
            window.homeMeasureMonthlyActive !== true
        ) {
            container.innerHTML = "";
            return;
        }

        const formatDate = value => {
            if (!value) return "Not available";

            const date = new Date(value);

            if (Number.isNaN(date.getTime())) return "Not available";

            return date.toLocaleDateString(undefined, {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
        };

        const nextPayment = window.homeMeasureMonthlyNextPaymentAt;
        const cancelAtPeriodEnd =
            window.homeMeasureMonthlyCancelAtPeriodEnd === true;

        container.innerHTML = `
        <div style="
            padding:10px 12px;
            margin:0 0 12px;
            border:1px solid #bfdbfe;
            border-radius:10px;
            background:#eff6ff;
        ">
            <div style="
                display:flex;
                align-items:center;
                gap:8px;
            ">
                <span style="
                    font-size:14px;
                    font-weight:800;
                    color:#1e40af;
                    flex:1;
                ">
                    ◈ Measure My Property
                </span>

                <span style="
                    padding:3px 8px;
                    border-radius:20px;
                    background:#dcfce7;
                    color:#15803d;
                    font-size:10px;
                    font-weight:800;
                ">
                    Active
                </span>

                <button
                    type="button"
                    id="homeMeasureSubscriptionSettings"
                    title="Subscription Management"
                    aria-label="Manage subscription"
                    style="
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        width:28px;
                        height:28px;
                        border:1px solid #bfdbfe;
                        border-radius:7px;
                        background:#ffffff;
                        color:#475569;
                        cursor:pointer;
                        font-size:16px;
                    "
                >
                    ⚙
                </button>
            </div>

            <div style="
                margin-top:5px;
                font-size:11px;
                color:#475569;
            ">
                ${cancelAtPeriodEnd ? "Access until: " : "Next payment: "}
                ${formatDate(nextPayment)}
            </div>
        </div>
    `;

        container.querySelector("#homeMeasureSubscriptionSettings")
            ?.addEventListener("click", () => {
                window.location.href = "dashboard.html#billing";
            });
    }

    window.HomeMeasurements = {
        ...window.HomeMeasurements,
        start,
        openWorkspace,
        restoreWorkspace,
        showPage,
        renderHomeDeeperUnderstandingAccess,
        renderHomeMeasureSubscriptionAccess,
        saveHomeMeasurementProfile,
        closeWorkspace,
        openRoom,
        openLifestyleArea,
        openGuidedLifestyleArea,
        openCanvasPoint,
        generateRoomMeasurementPoints,
        generateLifestyleMeasurementPoints,
        getHomeMeasurementCompletion,
        getHomeFloor,
        getHomeRooms,
        getRoomGridStats,
        saveHomeProject,
        openHistoricalMeasurementCycle
    };

    console.log("[HOME MEASUREMENTS] Export result:", typeof window.HomeMeasurements);
    console.log("[HOME MEASUREMENTS] Before module close");
})();
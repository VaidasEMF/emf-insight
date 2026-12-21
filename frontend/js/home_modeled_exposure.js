
(function () {
    "use strict";

    function getProject() {
        return window.AppState?.project || null;
    }

    function isSimpleReport(project) {
        return (
            window.AppMode?.current === "home" &&
            project?.homeWorkflow?.type === "simple_report"
        );
    }

    function hasCoordinates(item) {
        return (
            Number.isFinite(Number(item?.x)) &&
            Number.isFinite(Number(item?.y)) &&
            item?.x !== null &&
            item?.y !== null
        );
    }

    function getZoneType(zone) {
        return (
            zone?.zoneType ||
            window.OBJECT_CONFIGS?.[zone?.type]?.zoneType ||
            zone?.type ||
            "unknown"
        );
    }

    function normalizeSourceOperatingState(source) {
        const allowedStates = [
            "ON",
            "OFF",
            "STANDBY",
            "INTERMITTENT",
            "UNKNOWN"
        ];

        const state = String(
            source?.state || "UNKNOWN"
        ).toUpperCase();

        return allowedStates.includes(state)
            ? state
            : "UNKNOWN";
    }

    function interpretOperatingState(source) {
        const state = normalizeSourceOperatingState(source);

        const interpretations = {
            ON: "active",
            OFF: "inactive",
            STANDBY: "standby",
            INTERMITTENT: "intermittent",
            UNKNOWN: "uncertain"
        };

        return {
            state,
            interpretation: interpretations[state]
        };
    }

    function getSourceExposureEligibility(source) {
        const operating = interpretOperatingState(source);

        const eligibility = {
            ON: "eligible",
            OFF: "excluded",
            STANDBY: "requires_standby_profile",
            INTERMITTENT: "requires_duty_cycle",
            UNKNOWN: "uncertain"
        };

        return {
            state: operating.state,
            interpretation: operating.interpretation,
            eligibility: eligibility[operating.state]
        };
    }

    function getSourceProfile(source) {
        const configs = window.OBJECT_CONFIGS || {};
        const profile = configs[source?.type];

        if (!profile) {
            return {
                available: false,
                reason: "source_profile_not_found"
            };
        }

        return {
            available: true,
            type: source.type,
            risk: Number.isFinite(profile.risk)
                ? profile.risk
                : null,
            radius: Number.isFinite(profile.radius)
                ? profile.radius
                : null,
            placementType: profile.placementType || "indoor"
        };
    }

    function calculateHorizontalDistance(source, zone, floor) {
        if (!source || !zone || !floor) {
            return null;
        }

        if (
            !Number.isFinite(Number(source.x)) ||
            !Number.isFinite(Number(source.y)) ||
            !Number.isFinite(Number(zone.x)) ||
            !Number.isFinite(Number(zone.y))
        ) {
            return null;
        }

        if (source.x === null || source.y === null ||
            zone.x === null || zone.y === null) {
            return null;
        }

        if (floor.scaleConfirmed !== true) {
            return null;
        }

        const metersPerPixel = Number(floor.currentScale);

        if (
            !Number.isFinite(metersPerPixel) ||
            metersPerPixel <= 0
        ) {
            return null;
        }

        const dx = Number(source.x) - Number(zone.x);
        const dy = Number(source.y) - Number(zone.y);

        const pixelDistance = Math.hypot(dx, dy);

        return {
            horizontalDistanceM:
                pixelDistance * metersPerPixel,

            pixelDistance,

            metersPerPixel,

            distanceBasis: "calibrated_plan_2d",
            spatialConfidence: "plan_scale_based"
        };
    }


    function calculateSourceToZoneDistance(source, zone, floor) {
        if (!source || !zone || !floor) {
            return null;
        }

        if (
            !Number.isFinite(Number(source.x)) ||
            !Number.isFinite(Number(source.y)) ||
            !Number.isFinite(Number(zone.x)) ||
            !Number.isFinite(Number(zone.y))
        ) {
            return null;
        }

        if (
            source.x === null || source.y === null ||
            zone.x === null || zone.y === null
        ) {
            return null;
        }

        if (floor.scaleConfirmed !== true) {
            return null;
        }

        const metersPerPixel = Number(floor.currentScale);

        const widthM = Number(
            zone.measurementZoneDimensions?.width
        );

        const depthM = Number(
            zone.measurementZoneDimensions?.depth
        );

        if (
            !Number.isFinite(metersPerPixel) ||
            metersPerPixel <= 0 ||
            !Number.isFinite(widthM) ||
            widthM <= 0 ||
            !Number.isFinite(depthM) ||
            depthM <= 0
        ) {
            return null;
        }

        // Convert Lifestyle Area dimensions into plan pixels.
        const halfWidthPx = widthM / metersPerPixel / 2;
        const halfDepthPx = depthM / metersPerPixel / 2;

        // Transform source position into Lifestyle Area local coordinates.
        const rotationDeg =
            Number.isFinite(Number(zone.rotationDeg))
                ? Number(zone.rotationDeg)
                : 0;

        const rotationRad = -rotationDeg * Math.PI / 180;

        const offsetX = Number(source.x) - Number(zone.x);
        const offsetY = Number(source.y) - Number(zone.y);

        const localX =
            offsetX * Math.cos(rotationRad) -
            offsetY * Math.sin(rotationRad);

        const localY =
            offsetX * Math.sin(rotationRad) +
            offsetY * Math.cos(rotationRad);

        // Distance from source to the nearest rotated rectangle boundary.
        const dxPx = Math.max(
            Math.abs(localX) - halfWidthPx,
            0
        );

        const dyPx = Math.max(
            Math.abs(localY) - halfDepthPx,
            0
        );

        const distancePx = Math.hypot(dxPx, dyPx);

        const distanceM = distancePx * metersPerPixel;

        return {
            distanceToZoneM: distanceM,
            distanceToZonePx: distancePx,
            distanceToZoneCenterM:
                Math.hypot(
                    Number(source.x) - Number(zone.x),
                    Number(source.y) - Number(zone.y)
                ) * metersPerPixel,
            distanceBasis: "calibrated_plan_zone_boundary",
            spatialConfidence: "plan_scale_based",
            geometry: "rotated_rectangle",
            rotationDeg: rotationDeg
        };
    }


    function calculateVerticalDistance(source, zone, sourceFloor, zoneFloor) {
        if (!source || !zone || !sourceFloor || !zoneFloor) {
            return {
                available: false,
                reason: "missing_geometry"
            };
        }

        const sourceElevation = Number(sourceFloor.elevation_m);
        const zoneElevation = Number(zoneFloor.elevation_m);

        if (
            !Number.isFinite(sourceElevation) ||
            !Number.isFinite(zoneElevation)
        ) {
            return {
                available: false,
                reason: "floor_elevation_unavailable"
            };
        }
        const sourceHeight = Number(source.z);
        const zoneHeight = Number(zone.z);

        if (
            source.z === null ||
            source.z === undefined ||
            zone.z === null ||
            zone.z === undefined ||
            !Number.isFinite(sourceHeight) ||
            !Number.isFinite(zoneHeight)
        ) {
            return {
                available: false,
                reason: "object_height_unavailable",
                floorElevationDifferenceM:
                    sourceElevation - zoneElevation
            };
        }

        const sourceAbsoluteZ = sourceElevation + sourceHeight;
        const zoneAbsoluteZ = zoneElevation + zoneHeight;

        return {
            available: true,
            verticalDistanceM:
                sourceAbsoluteZ - zoneAbsoluteZ,
            sourceAbsoluteZM: sourceAbsoluteZ,
            zoneAbsoluteZM: zoneAbsoluteZ,
            distanceBasis: "floor_elevation_plus_object_height",
            spatialConfidence: "geometry_based"
        };
    }


    function calculateSourceZoneRelationship(source, zone, sourceFloor, zoneFloor) {
        if (!source || !zone || !sourceFloor || !zoneFloor) {
            return {
                available: false,
                reason: "missing_geometry"
            };
        }

        const horizontal = calculateSourceToZoneDistance(
            source,
            zone,
            sourceFloor
        );

        if (!horizontal) {
            return {
                available: false,
                reason: "horizontal_distance_unavailable"
            };
        }

        const vertical = calculateVerticalDistance(
            source,
            zone,
            sourceFloor,
            zoneFloor
        );

        const sameFloor =
            Number(source.floorIndex) === Number(zone.floorIndex);

        if (vertical.available) {
            return {
                available: true,
                sameFloor,
                horizontalDistanceM: horizontal.distanceToZoneM,
                verticalDistanceM: vertical.verticalDistanceM,
                distance3DM: Math.hypot(
                    horizontal.distanceToZoneM,
                    vertical.verticalDistanceM
                ),
                distanceBasis: "calibrated_plan_3d_zone_boundary",
                spatialConfidence: horizontal.spatialConfidence,
                geometry: horizontal.geometry
            };
        }

        return {
            available: true,
            sameFloor,
            horizontalDistanceM: horizontal.distanceToZoneM,
            verticalDistanceM: null,
            distance3DM: null,
            distanceBasis: "calibrated_plan_2d_zone_boundary",
            spatialConfidence: horizontal.spatialConfidence,
            verticalStatus: vertical.reason,
            floorElevationDifferenceM:
                vertical.floorElevationDifferenceM ?? null,
            geometry: horizontal.geometry
        };
    }

    function calculateSourceExposureContribution(
        source,
        relationship,
        floor
    ) {
        if (!source || !relationship || !floor) {
            return {
                available: false,
                reason: "missing_input",
                contribution: null
            };
        }

        const operating = source.operating;
        const profile = source.sourceProfile;

        if (!operating || !profile?.available) {
            return {
                available: false,
                reason: "source_profile_unavailable",
                contribution: null
            };
        }

        if (operating.state === "OFF") {
            return {
                available: true,
                state: "OFF",
                contribution: 0,
                reason: "source_inactive"
            };
        }

        if (operating.state !== "ON") {
            return {
                available: false,
                state: operating.state,
                contribution: null,
                reason: operating.eligibility
            };
        }

        if (
            !Number.isFinite(profile.risk) ||
            !Number.isFinite(profile.radius) ||
            profile.radius <= 0
        ) {
            return {
                available: false,
                reason: "invalid_source_profile",
                contribution: null
            };
        }

        if (floor.scaleConfirmed !== true) {
            return {
                available: false,
                reason: "scale_not_confirmed",
                contribution: null
            };
        }

        const metersPerPixel = Number(floor.currentScale);

        if (
            !Number.isFinite(metersPerPixel) ||
            metersPerPixel <= 0
        ) {
            return {
                available: false,
                reason: "invalid_plan_scale",
                contribution: null
            };
        }

        if (
            !Number.isFinite(relationship.distance3DM)
        ) {
            return {
                available: false,
                reason: "3d_distance_unavailable",
                contribution: null
            };
        }

        const radiusM = profile.radius * metersPerPixel;

        const distanceFactor = Math.max(
            0,
            1 - relationship.distance3DM / radiusM
        );

        const contribution =
            profile.risk * distanceFactor;

        return {
            available: true,
            state: "ON",
            contribution,
            distanceM: relationship.distance3DM,
            radiusM,
            distanceFactor,
            calculationBasis: "relative_3d_modeled_exposure"
        };
    }

    function calculateAllSourceZoneRelationships() {
        const input = collectInput();

        if (!input.available) {
            return {
                available: false,
                reason: input.reason,
                relationships: []
            };
        }

        const allZones = input.floors.flatMap(
            floor => floor.zones
        );

        const allSources = [
            ...input.floors.flatMap(floor =>
                floor.indoorSources.map(source => ({
                    ...source,
                    sourceCategory: "indoor"
                }))
            ),

            ...input.outdoorSources
                .filter(source => source.placed)
                .map(source => ({
                    ...source,
                    sourceCategory: "outdoor"
                }))
        ];

        const relationships = [];

        allSources.forEach(source => {
            allZones.forEach(zone => {
                const sourceFloor =
                    input.floors[source.floorIndex] || null;

                const zoneFloor =
                    input.floors[zone.floorIndex] || null;

                let relationship;

                if (!sourceFloor || !zoneFloor) {
                    relationship = {
                        available: false,
                        reason: "floor_geometry_unavailable"
                    };
                } else if (
                    source.floorIndex !== zone.floorIndex
                ) {
                    relationship = {
                        available: false,
                        reason: "cross_floor_alignment_unverified",
                        sameFloor: false
                    };
                } else {
                    relationship =
                        calculateSourceZoneRelationship(
                            source,
                            zone,
                            sourceFloor,
                            zoneFloor
                        );
                }

                const exposureContribution =
                    relationship.available
                        ? calculateSourceExposureContribution(
                            source,
                            relationship,
                            sourceFloor
                        )
                        : {
                            available: false,
                            reason: relationship.reason || "relationship_unavailable",
                            contribution: null
                        };

                relationships.push({
                    sourceId: source.id,
                    sourceType: source.type,
                    sourceCategory: source.sourceCategory,
                    sourceFloorIndex: source.floorIndex,
                    sourceFloorId: source.floorId,
                    operating: source.operating,
                    sourceProfile: source.sourceProfile,
                    exposureContribution,
                    zoneId: zone.id,
                    zoneType: zone.type,
                    zoneFloorIndex: zone.floorIndex,
                    zoneFloorId: zone.floorId,

                    ...relationship
                });
            });
        });

        return {
            available: true,
            workflow: input.workflow,

            summary: {
                sourceCount: allSources.length,
                lifestyleAreaCount: allZones.length,
                relationshipCount: relationships.length,

                availableRelationships: relationships.filter(
                    item => item.available
                ).length,

                unavailableRelationships: relationships.filter(
                    item => !item.available
                ).length
            },

            relationships
        };
    }


    function collectInput() {
        const project = getProject();

        if (!project || !isSimpleReport(project)) {
            return {
                available: false,
                reason: "simple_report_required"
            };
        }

        const floors = Array.isArray(project.floors)
            ? project.floors
            : [];

        const outdoorSources = Array.isArray(project.outdoorSources)
            ? project.outdoorSources
            : [];

        const floorData = floors.map((floor, index) => {
            const zones = Array.isArray(floor.zones)
                ? floor.zones
                : [];

            const indoorSources = Array.isArray(floor.sources)
                ? floor.sources
                : [];

            const relationships = Array.isArray(
                floor.outdoorSourceRelationships
            )
                ? floor.outdoorSourceRelationships
                : [];

            return {
                floorIndex: index,
                floorId: floor.id || null,
                floorName: floor.name || `Floor ${index + 1}`,
                scaleConfirmed: floor.scaleConfirmed === true,
                currentScale: floor.currentScale,
                elevationM:
                    typeof floor.elevation_m === "number" &&
                        Number.isFinite(floor.elevation_m)
                        ? floor.elevation_m
                        : null,

                zones: zones.map(zone => ({
                    id: zone.id || null,
                    floorIndex: Number.isInteger(zone.floorIndex)
                        ? zone.floorIndex
                        : index,
                    floorId: floor.id || null,
                    type: getZoneType(zone),
                    x: zone.x,
                    y: zone.y,

                    rotationDeg:
                        Number.isFinite(Number(zone.rotationDeg))
                            ? Number(zone.rotationDeg)
                            : 0,

                    z: zone.z ?? null,
                    measurementZoneDimensions:
                        zone.measurementZoneDimensions
                            ? {
                                width: zone.measurementZoneDimensions.width,
                                depth: zone.measurementZoneDimensions.depth
                            }
                            : null,
                    coordinatesValid: hasCoordinates(zone),
                    hours: zone.hours ?? zone.hoursPerDay ?? null,
                    source: zone
                })),

                indoorSources: indoorSources.map(source => ({
                    id: source.id || null,
                    floorIndex: Number.isInteger(source.floorIndex)
                        ? source.floorIndex
                        : index,
                    floorId: floor.id || null,
                    type: source.type || null,
                    x: source.x,
                    y: source.y,
                    z: source.z ?? null,
                    operating: getSourceExposureEligibility(source),
                    sourceProfile: getSourceProfile(source),
                    coordinatesValid: hasCoordinates(source),
                    source: source
                })),

                outdoorRelationships: relationships.map(relationship => ({
                    sourceId: relationship.sourceId || null,
                    targetAreaId: relationship.targetAreaId || null,
                    targetAreaType: relationship.targetAreaType || null,
                    spatialRelationship:
                        relationship.spatialRelationship || null,
                    distanceBasis: relationship.distanceBasis || null,
                    spatialConfidence:
                        relationship.spatialConfidence || null
                }))
            };
        });

        const outdoorSourceData = outdoorSources.map(source => {
            const matchedFloorIndex = Number.isInteger(source.floorIndex)
                ? source.floorIndex
                : source.floorId
                    ? floors.findIndex(floor => floor.id === source.floorId)
                    : -1;

            const matchedFloor =
                matchedFloorIndex >= 0
                    ? floors[matchedFloorIndex]
                    : null;

            return {
                id: source.id || null,
                floorIndex:
                    matchedFloorIndex >= 0
                        ? matchedFloorIndex
                        : null,
                floorId:
                    source.floorId ||
                    matchedFloor?.id ||
                    null,
                elevationM:
                    typeof matchedFloor?.elevation_m === "number" &&
                        Number.isFinite(matchedFloor.elevation_m)
                        ? matchedFloor.elevation_m
                        : null,
                type: source.type || null,
                x: source.x,
                y: source.y,
                z: source.z ?? null,
                operating: getSourceExposureEligibility(source),
                sourceProfile: getSourceProfile(source),
                placed:
                    source.placed === true ||
                    source.placementState === "placed" ||
                    source.state === "placed" ||
                    source.state === "on" ||
                    source.state === "off" ||
                    source.state === "standby" ||
                    source.state === "intermittent" ||
                    source.state === "unknown",
                coordinatesValid: hasCoordinates(source),
                source: source
            };
        });

        const allZones = floorData.flatMap(floor => floor.zones);
        const allIndoorSources = floorData.flatMap(
            floor => floor.indoorSources
        );

        return {
            available: true,
            workflow: "simple_report",

            summary: {
                floorCount: floorData.length,
                lifestyleAreaCount: allZones.length,
                indoorSourceCount: allIndoorSources.length,
                outdoorSourceCount: outdoorSourceData.length,

                zonesWithCoordinates: allZones.filter(
                    item => item.coordinatesValid
                ).length,

                indoorSourcesWithCoordinates: allIndoorSources.filter(
                    item => item.coordinatesValid
                ).length,

                placedOutdoorSources: outdoorSourceData.filter(
                    item => item.placed && item.coordinatesValid
                ).length
            },

            floors: floorData,
            outdoorSources: outdoorSourceData
        };
    }

    window.HomeModeledExposure = {
        collectInput,
        calculateHorizontalDistance,
        calculateSourceToZoneDistance,
        calculateVerticalDistance,
        calculateSourceZoneRelationship,
        calculateSourceExposureContribution,
        calculateAllSourceZoneRelationships
    };

})();

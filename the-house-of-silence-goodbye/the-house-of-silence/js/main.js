// The game loop: update every system, then draw.
const clock = new THREE.Clock();

function frame() {
    requestAnimationFrame(frame);
    const dt = bagOpen || reading ? 0 : Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    playerUpdate(dt, t);
    bodyUpdate(dt);
    updateDoors(dt);
    lightingUpdate(dt, t);
    bedroomUpdate(dt, t);
    bedroomDetailUpdate(dt, t);
    lilyUpdate(dt, t);
    studyUpdate(t);
    masterUpdate(dt, t);
    hallUpdate(dt, t);
    chaseUpdate(dt, t);
    stairUpdate(dt);
    boardsUpdate(dt);
    dinUpdate(dt);
    stairGateUpdate();
    livUpdate(dt, t);
    foyerUpdate(dt, t);
    storageUpdate(t);
    bathUpdate(dt, t);
    libraryUpdate(dt, t);
    ballroomUpdate(dt, t);
    linenUpdate(dt, t);
    nurseryUpdate(dt, t);
    finalUpdate(dt, t);
    secretUpdate(dt);
    updatePrompt();
    objectiveUpdate(dt);
    guideUpdate(dt);
    atmosphereUpdate(t, dt);
    hauntUpdate(dt, t);
    altarUpdate(dt, t);
    hallEventsUpdate(dt, t);
    passageUpdate(dt, t);
    groundAtmosphereUpdate(t);
    roomUpgradesUpdate(dt);
    tensionUpdate(dt);
    returnsUpdate(dt);
    finalWalkUpdate(dt, t);
    ladderUpdate(dt);
    netherUpdate(dt, t);
    armoryUpdate(dt);
    scareUpdate(dt, t);
    atticUpdate(t);
    pileUpdate(dt, t);
    basementAtmosphereUpdate(dt);
    reunionUpdate(dt);
    walkOutUpdate(dt);
    knockoutUpdate(dt);
    modelsUpdate(dt);
    // a faded-out figure must not be drawn at all, or it cuts a silhouette out of whatever is behind it
    for (const list of [em, dm, lilyMats]) for (const m of list) m.visible = m.opacity > 0.01;
    renderer.render(scene, cam);
}
frame();



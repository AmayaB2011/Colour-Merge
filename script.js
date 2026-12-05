let defaultColours = ['#E53D73', '#FFB33C', '#2d6cdf', '#9C005C'];
let defaultStartingNumbers = [1, 1, 2, 2, 2, 2, 3, 3, 3];
let colours = [...defaultColours];
let startingNumbers = [...defaultStartingNumbers];
let isDragging = false;
let startLeft, startTop, currentPlace, currentInner, hoverOver;
let slidingElements = new Set();
let finishTimer = null;
let score = 0
let bestScore = localStorage.getItem("bestScore") || 0;
let chain = 1;
let AREA = {fullCover: 4, halfCover: 2, quarterCover: 1};
let displayedScore = 0;
let scoreTimer = null;
let gameOver = false;

function createInnerPlace(parent, animate) {
    if (score >= 80 && !colours.includes('#00B2A1') && !startingNumbers.includes(4)) {
        colours.push('#00B2A1');
        startingNumbers.push(4);
        startingNumbers.push(4);
        console.log(colours);
        console.log(startingNumbers);
    }
    if (score >= 150 && !colours.includes('#F68530') && startingNumbers.filter(item => item === 4).length == 2) {
        colours.push('#F68530');
        startingNumbers.push(4);
        console.log(colours);
        console.log(startingNumbers);
    }
    if (score >= 250 && startingNumbers.filter(item => item === 4).length == 3) {
        startingNumbers.push(4);
        console.log(colours);
        console.log(startingNumbers);
    }
    if (score >= 350 && !colours.includes('#FF9E9E')) { 
        colours.push('#FF9E9E'); 
        console.log(colours);
        console.log(startingNumbers);
    }
    if (score >= 450 && startingNumbers.includes(1)) {
        startingNumbers = startingNumbers.filter(item => item !== 1);
        console.log(colours);
        console.log(startingNumbers);
    }
    if (score >= 600 && startingNumbers.filter(item => item === 2).length == 4) {
        for (let i = 0; i < 2; i++) {
            if (startingNumbers.indexOf(2) !== -1) { startingNumbers.splice(startingNumbers.indexOf(2), 1); }
        }
        console.log(colours);
        console.log(startingNumbers);
    }
    let innerPlace = document.createElement('div');
    innerPlace.classList.add('innerPlace');
    parent.appendChild(innerPlace);
    if (animate) {
        innerPlace.style.transform = 'scale(0)';
        requestAnimationFrame(() => {
            innerPlace.style.transform = 'scale(1)';
        });
    }
    ['fullCover', 'halfCover', 'halfCover', 'halfCover', 'halfCover', 'quarterCover', 'quarterCover', 'quarterCover', 'quarterCover'].forEach(type => {
        let div = document.createElement("div");
        div.classList.add(type);
        div.style.height = '100%';
        div.style.width = '100%';
        innerPlace.appendChild(div);
    });
    let amount = startingNumbers[Math.floor(Math.random() * startingNumbers.length)];
    let shuffled = [...colours].sort(() => Math.random() - 0.5);
    let topLeft, topRight, bottomLeft, bottomRight;
    if (amount == 1) {
        let colour = colours[Math.floor(Math.random() * colours.length)];
        innerPlace.children[0].style.backgroundColor = colour;
        topLeft = topRight = bottomLeft = bottomRight = colour;
    } else if (amount == 2) {
        if (Math.random() < 0.5) {
            topLeft = topRight = shuffled[0];
            innerPlace.children[3].style.backgroundColor = shuffled[0];
            bottomLeft = bottomRight = shuffled[1];
            innerPlace.children[4].style.backgroundColor = shuffled[1];
        } else {
            topLeft = bottomLeft = shuffled[0];
            innerPlace.children[1].style.backgroundColor = shuffled[0];
            topRight = bottomRight = shuffled[1];
            innerPlace.children[2].style.backgroundColor = shuffled[1];
        }
    } else if (amount == 3) {
        let colors = shuffled.slice(0, 3);
        if (Math.random() < 0.5) {
            topLeft = colors[0];
            innerPlace.children[5].style.backgroundColor = shuffled[0];
            topRight = colors[1];
            bottomLeft = colors[2];
            bottomRight = [colors[1], colors[2]][Math.floor(Math.random() * 2)];
            if (topRight == bottomRight) {
                innerPlace.children[2].style.backgroundColor = topRight;
                innerPlace.children[7].style.backgroundColor = bottomLeft;
            } else {
                innerPlace.children[4].style.backgroundColor = bottomLeft;
                innerPlace.children[6].style.backgroundColor = topRight;
            }
        } else {
            topLeft = [colors[0], colors[1]][Math.floor(Math.random() * 2)];
            topRight = colors[0];
            bottomLeft = colors[1];
            bottomRight = colors[2];
            innerPlace.children[8].style.backgroundColor = shuffled[2];
            if (topLeft == topRight) {
                innerPlace.children[3].style.backgroundColor = topRight;
                innerPlace.children[7].style.backgroundColor = bottomLeft;
            } else {
                innerPlace.children[1].style.backgroundColor = bottomLeft;
                innerPlace.children[6].style.backgroundColor = topRight;
            }
        }
    } else if (amount == 4) {
        topLeft = shuffled[0];
        innerPlace.children[5].style.backgroundColor = shuffled[0];
        topRight = shuffled[1];
        innerPlace.children[6].style.backgroundColor = shuffled[1];
        bottomLeft = shuffled[2];
        innerPlace.children[7].style.backgroundColor = shuffled[2];
        bottomRight = shuffled[3];
        innerPlace.children[8].style.backgroundColor = shuffled[3];
    }
    document.querySelectorAll('.innerPlace').forEach(updateInnerPlaceDataset);
    innerPlace.addEventListener("mousedown", startDrag);
    innerPlace.addEventListener("touchstart", startDrag);
}
createInnerPlace(document.getElementById('place0'), false);
createInnerPlace(document.getElementById('place1'), false);
createInnerPlace(document.getElementById('place2'), false);
document.addEventListener("mousemove", drag);
document.addEventListener("touchmove", drag, { passive: false });
document.addEventListener("mouseup", stopDrag);
document.addEventListener("touchend", stopDrag);

function updateInnerPlaceDataset(innerPlace) {
    function getCornerColor(indices) {
        for (let i of indices) {
            if (innerPlace.children[i].style.backgroundColor) {
                return innerPlace.children[i].style.backgroundColor;
            }
        }
        return 'none';
    }
    innerPlace.dataset.colors = JSON.stringify({
        topLeft: getCornerColor([5, 1, 3, 0]),
        topRight: getCornerColor([6, 2, 3, 0]),
        bottomLeft: getCornerColor([7, 1, 4, 0]),
        bottomRight: getCornerColor([8, 2, 4, 0])
    });
    for (let i = 0; i < 16; i++) {
        if (document.getElementById(`box${i}`).children[0] && Object.values(JSON.parse(document.getElementById(`box${i}`).children[0].dataset.colors)).every(color => color === "none")) {
            document.getElementById(`box${i}`).children[0].remove();
        }
    }
}

function startDrag(e) {
    if (gameOver) return;
    currentInner = e.currentTarget;
    currentPlace = currentInner.parentElement;
    if (!currentPlace.classList.contains('place')) return;
    isDragging = true;
    startLeft = currentInner.offsetLeft;
    startTop = currentInner.offsetTop;
}
function drag(e) {
    if (!isDragging || !currentInner) return;
    e.preventDefault();
    let t = e.touches ? e.touches[0] : e;
    currentInner.style.left = (t.clientX - currentPlace.getBoundingClientRect().left - currentInner.offsetWidth / 2) + "px";
    currentInner.style.top = (t.clientY - currentPlace.getBoundingClientRect().top - currentInner.offsetHeight / 2) + "px";
}
function stopDrag(e) {
    if (!isDragging) return;
    let t = e.changedTouches ? e.changedTouches[0] : e;
    isDragging = false;
    currentInner.style.pointerEvents = 'none';
    hoverOver = document.elementFromPoint(t.clientX, t.clientY) && document.elementFromPoint(t.clientX, t.clientY).classList.contains('box') ? document.elementFromPoint(t.clientX, t.clientY) : undefined;
    currentInner.style.pointerEvents = 'auto';

    if (hoverOver == undefined) {
        currentInner.style.left = startLeft + 'px';
        currentInner.style.top = startTop + 'px';
    } else {
        hoverOver.appendChild(currentInner);
        currentInner.style.left = '0';
        currentInner.style.top = '0';
        createInnerPlace(currentPlace, true);
        
        chain = 1;
        let groups = findTouching(parseInt(hoverOver.id.match(/\d+/)[0]));
        groups.forEach(slideTogether);
        if (groups.length === 0) checkGameOver();
    }
    document.querySelectorAll('.innerPlace').forEach(updateInnerPlaceDataset);
}

function checkForMatches(boxNumbers) {
    let claimed = new Set();
    let groups = [];
    boxNumbers.forEach(n => {
        findTouching(n).forEach(group => {
            if (group.some(el => slidingElements.has(el) || claimed.has(el))) return;
            group.forEach(el => claimed.add(el));
            groups.push(group);
        });
    });
    if (groups.length === 0) {
        checkGameOver();
        return;
    }
    chain++;
    groups.forEach(slideTogether);
}

function findTouching(boxnumber) {
    document.querySelectorAll('.innerPlace').forEach(updateInnerPlaceDataset);
    let tileChild = document.getElementById(`box${boxnumber}`).children[0];
    let aboveTopLeft, aboveTopRight, belowBottomRight, belowBottomLeft, leftTopLeft, rightTopRight, rightBottomRight, leftBottomLeft, tileLeft, tileRight;
    let tileAbove = document.getElementById(`box${boxnumber - 4}`)?.children[0] || null;
    let tileBelow = document.getElementById(`box${boxnumber + 4}`)?.children[0] || null;
    let touchingDirections = {top: [], right: [], bottom: [], left: []};
    let touchingOnLeft = [];
    let touchingAbove = [];
    let touchingOnRight = [];
    let touchingBelow = [];
    let touching = [];
    let combineGroups = [];
    if (!tileChild) return []; 
    if (![0, 4, 8, 12].includes(boxnumber)) tileLeft = document.getElementById(`box${boxnumber - 1}`).children[0];
    if (![3, 7, 11, 15].includes(boxnumber)) tileRight = document.getElementById(`box${boxnumber + 1}`).children[0];
    
    function coloursOf(place) {
        if (!place || !place.dataset.colors) return {topLeft: "none", topRight: "none", bottomLeft: "none", bottomRight: "none"};
        return JSON.parse(place.dataset.colors);
    }
    function addToTouching(coverNumber, direction1, condition1, direction2, condition2) {
        if (!touching.includes(tileChild.children[coverNumber])) touching.push(tileChild.children[coverNumber]);
        if (condition1 && !touchingDirections[direction1].includes(tileChild.children[coverNumber])) touchingDirections[direction1].push(tileChild.children[coverNumber]);
        if (condition2 && !touchingDirections[direction2].includes(tileChild.children[coverNumber])) touchingDirections[direction2].push(tileChild.children[coverNumber]);
    }
    function swapChild(list, removeChild, addChild) {
        list = list.filter(child => child !== removeChild);
        list.push(addChild);
        return list;
    }
    function addGroup(directionList, neighborList, tile) {
        if (!directionList.includes(tile)) return;
        for (let i = 0; i < neighborList.length; i++) {
            if (!neighborList[i].style.backgroundColor) continue;
            if (!tile.style.backgroundColor) continue;
            if (neighborList[i].style.backgroundColor === tile.style.backgroundColor) {
                if (combineGroups.findIndex(a => a.includes(tile)) !== -1) {
                    combineGroups[combineGroups.findIndex(a => a.includes(tile))].push(neighborList[i]);
                } else {
                    combineGroups.push([tile, neighborList[i]]);
                }
            }
        }
    }
    if (tileAbove && coloursOf(tileAbove).bottomLeft == coloursOf(tileChild).topLeft) aboveTopLeft = true;
    if (tileAbove && coloursOf(tileAbove).bottomRight == coloursOf(tileChild).topRight) aboveTopRight = true;
    if (tileBelow && coloursOf(tileBelow).topRight == coloursOf(tileChild).bottomRight) belowBottomRight = true;
    if (tileBelow && coloursOf(tileBelow).topLeft == coloursOf(tileChild).bottomLeft) belowBottomLeft = true;
    if (tileLeft && coloursOf(tileLeft).topRight == coloursOf(tileChild).topLeft) leftTopLeft = true;
    if (tileRight && coloursOf(tileRight).topLeft == coloursOf(tileChild).topRight) rightTopRight = true;
    if (tileRight && coloursOf(tileRight).bottomLeft == coloursOf(tileChild).bottomRight) rightBottomRight = true;
    if (tileLeft && coloursOf(tileLeft).bottomRight == coloursOf(tileChild).bottomLeft) leftBottomLeft = true;
    if (aboveTopLeft) touchingAbove.push(tileAbove.children[7]);
    if (aboveTopRight) touchingAbove.push(tileAbove.children[8]);
    if (belowBottomRight) touchingBelow.push(tileBelow.children[6]);
    if (belowBottomLeft) touchingBelow.push(tileBelow.children[5]);
    if (leftTopLeft) touchingOnLeft.push(tileLeft.children[6]);
    if (rightTopRight) touchingOnRight.push(tileRight.children[5]);
    if (rightBottomRight) touchingOnRight.push(tileRight.children[7]);
    if (leftBottomLeft) touchingOnLeft.push(tileLeft.children[8]);
    if ((aboveTopLeft || aboveTopRight) && coloursOf(tileAbove).bottomLeft == coloursOf(tileAbove).bottomRight) touchingAbove = [tileAbove.children[4]];
    if ((belowBottomLeft || belowBottomRight) && coloursOf(tileBelow).topLeft == coloursOf(tileBelow).topRight) touchingBelow = [tileBelow.children[3]];
    if ((leftTopLeft || leftBottomLeft) && coloursOf(tileLeft).topRight == coloursOf(tileLeft).bottomRight) touchingOnLeft = [tileLeft.children[2]];
    if ((rightTopRight || rightBottomRight) && coloursOf(tileRight).topLeft == coloursOf(tileRight).bottomLeft) touchingOnRight = [tileRight.children[1]];
    if (aboveTopLeft && coloursOf(tileAbove).bottomLeft == coloursOf(tileAbove).topLeft) touchingAbove = swapChild(touchingAbove, tileAbove.children[7], tileAbove.children[1]);
    if (aboveTopRight && coloursOf(tileAbove).bottomRight == coloursOf(tileAbove).topRight) touchingAbove = swapChild(touchingAbove, tileAbove.children[8], tileAbove.children[2]);
    if (belowBottomLeft && coloursOf(tileBelow).topLeft == coloursOf(tileBelow).bottomLeft) touchingBelow = swapChild(touchingBelow, tileBelow.children[5], tileBelow.children[1]);
    if (belowBottomRight && coloursOf(tileBelow).topRight == coloursOf(tileBelow).bottomRight) touchingBelow = swapChild(touchingBelow, tileBelow.children[6], tileBelow.children[2]);
    if (leftTopLeft && coloursOf(tileLeft).topRight == coloursOf(tileLeft).topLeft) touchingOnLeft = swapChild(touchingOnLeft, tileLeft.children[6], tileLeft.children[3]);
    if (leftBottomLeft && coloursOf(tileLeft).bottomRight == coloursOf(tileLeft).bottomLeft) touchingOnLeft = swapChild(touchingOnLeft, tileLeft.children[8], tileLeft.children[4]);
    if (rightTopRight && coloursOf(tileRight).topLeft == coloursOf(tileRight).topRight) touchingOnRight = swapChild(touchingOnRight, tileRight.children[5], tileRight.children[3]);
    if (rightBottomRight && coloursOf(tileRight).bottomLeft == coloursOf(tileRight).bottomRight) touchingOnRight = swapChild(touchingOnRight, tileRight.children[7], tileRight.children[4]);
    if (tileAbove && (coloursOf(tileAbove).topRight == coloursOf(tileAbove).topLeft && coloursOf(tileAbove).topRight == coloursOf(tileAbove).bottomRight && coloursOf(tileAbove).topRight == coloursOf(tileAbove).bottomLeft) && (aboveTopLeft || aboveTopRight)) touchingAbove = [tileAbove.children[0]];
    if (tileBelow && (coloursOf(tileBelow).topRight == coloursOf(tileBelow).topLeft && coloursOf(tileBelow).topRight == coloursOf(tileBelow).bottomRight && coloursOf(tileBelow).topRight == coloursOf(tileBelow).bottomLeft) && (belowBottomLeft || belowBottomRight)) touchingBelow = [tileBelow.children[0]];
    if (tileLeft && (coloursOf(tileLeft).topRight == coloursOf(tileLeft).topLeft && coloursOf(tileLeft).topRight == coloursOf(tileLeft).bottomRight && coloursOf(tileLeft).topRight == coloursOf(tileLeft).bottomLeft) && (leftTopLeft || leftBottomLeft)) touchingOnLeft = [tileLeft.children[0]];
    if (tileRight && (coloursOf(tileRight).topRight == coloursOf(tileRight).topLeft && coloursOf(tileRight).topRight == coloursOf(tileRight).bottomRight && coloursOf(tileRight).topRight == coloursOf(tileRight).bottomLeft) && (rightTopRight || rightBottomRight)) touchingOnRight = [tileRight.children[0]];
    if (aboveTopLeft || leftTopLeft) {
        if (coloursOf(tileChild).topLeft == coloursOf(tileChild).bottomRight) addToTouching(0, 'top', aboveTopLeft, 'left', leftTopLeft);
        else if (coloursOf(tileChild).topLeft == coloursOf(tileChild).topRight) addToTouching(3, 'top', aboveTopLeft, 'left', leftTopLeft);
        else if (coloursOf(tileChild).topLeft == coloursOf(tileChild).bottomLeft) addToTouching(1, 'top', aboveTopLeft, 'left', leftTopLeft);
        else addToTouching(5, 'top', aboveTopLeft, 'left', leftTopLeft);
    }
    if (aboveTopRight || rightTopRight) {
        if (coloursOf(tileChild).topRight == coloursOf(tileChild).bottomLeft) addToTouching(0, 'top', aboveTopRight, 'right', rightTopRight);
        else if (coloursOf(tileChild).topRight == coloursOf(tileChild).topLeft) addToTouching(3, 'top', aboveTopRight, 'right', rightTopRight);
        else if (coloursOf(tileChild).topRight == coloursOf(tileChild).bottomRight) addToTouching(2, 'top', aboveTopRight, 'right', rightTopRight);
        else addToTouching(6, 'top', aboveTopRight, 'right', rightTopRight);
    }
    if (belowBottomRight || rightBottomRight) {
        if (coloursOf(tileChild).bottomRight == coloursOf(tileChild).topLeft) addToTouching(0, 'bottom', belowBottomRight, 'right', rightBottomRight);
        else if (coloursOf(tileChild).bottomRight == coloursOf(tileChild).bottomLeft) addToTouching(4, 'bottom', belowBottomRight, 'right', rightBottomRight);
        else if (coloursOf(tileChild).bottomRight == coloursOf(tileChild).topRight) addToTouching(2, 'bottom', belowBottomRight, 'right', rightBottomRight);
        else addToTouching(8, 'bottom', belowBottomRight, 'right', rightBottomRight);
    }
    if (belowBottomLeft || leftBottomLeft) {
        if (coloursOf(tileChild).bottomLeft == coloursOf(tileChild).topRight) addToTouching(0, 'bottom', belowBottomLeft, 'left', leftBottomLeft);
        else if (coloursOf(tileChild).bottomLeft == coloursOf(tileChild).bottomRight) addToTouching(4, 'bottom', belowBottomLeft, 'left', leftBottomLeft);
        else if (coloursOf(tileChild).bottomLeft == coloursOf(tileChild).topLeft) addToTouching(1, 'bottom', belowBottomLeft, 'left', leftBottomLeft);
        else addToTouching(7, 'bottom', belowBottomLeft, 'left', leftBottomLeft);
    }
    for (let i = 0; i < touching.length; i++) {
        addGroup(touchingDirections.top, touchingAbove, touching[i]);
        addGroup(touchingDirections.bottom, touchingBelow, touching[i]);
        addGroup(touchingDirections.left, touchingOnLeft, touching[i]);
        addGroup(touchingDirections.right, touchingOnRight, touching[i]);
    }
    return combineGroups;
}

function slideTogether(group) {
    scoreGroup(group);
    let totalX = 0, totalY = 0;
    for (let i = 0; i < group.length; i++) {
        const r = group[i].getBoundingClientRect();
        totalX += r.left + r.width / 2;
        totalY += r.top + r.height / 2;
    }
    totalX /= group.length;
    totalY /= group.length;

    for (let i = 0; i < group.length; i++) {
        const r = group[i].getBoundingClientRect();
        const currentX = r.left + r.width / 2;
        const currentY = r.top + r.height / 2;
        slidingElements.add(group[i]);
        group[i].style.transition = 'transform 0.3s ease';
        group[i].style.transform = `translate(${totalX - currentX}px, ${totalY - currentY}px) scale(0)`;
    }
    clearTimeout(finishTimer);
    finishTimer = setTimeout(finishSlides, 320);
}
function finishSlides() {
    finishTimer = null;
    let affectedPlaces = new Set();
    let affectedBoxes = new Set();
    slidingElements.forEach(el => {
        el.style.transition = '';
        el.style.transform = '';
        el.style.backgroundColor = '';
        affectedPlaces.add(el.parentElement);
    });
    slidingElements.clear();

    document.querySelectorAll('.innerPlace').forEach(updateInnerPlaceDataset);
    affectedPlaces.forEach(place => {
        if (!place.isConnected) return;
        let remaining = Array.from(place.children).filter(c => c.style.backgroundColor);
        if (remaining.length === 0) {
            place.remove();
        } else {
            affectedBoxes.add(parseInt(place.parentElement.id.match(/\d+/)[0]));
            expand(remaining);
        }
    });
    if (affectedBoxes.size > 0) {
        setTimeout(() => checkForMatches([...affectedBoxes]), 350);
    }
}

function pieceArea(el) {
    for (const cls in AREA) if (el.classList.contains(cls)) return AREA[cls];
    return 0;
}
function scoreGroup(group) {
    let area = group.reduce((sum, el) => sum + pieceArea(el), 0);
    let groupBonus = 1 + 0.5 * Math.max(0, group.length - 2);
    let chainBonus = 1 + 0.5 * (chain - 1);
    score += Math.round(area * groupBonus * chainBonus);
    animateScore();
}

function animateScore() {
    if (scoreTimer) return;
    const scoreEl = document.getElementById('score');
    const tick = () => {
        const gap = score - displayedScore;
        if (gap <= 0) { scoreTimer = null; return; }
        displayedScore += Math.min(gap, Math.random() < 0.5 ? 1 : 2);
        scoreEl.textContent = displayedScore;
        scoreTimer = setTimeout(tick, Math.max(25, 80 - gap));
    };
    tick();
}

function expand(toExpand) {
    let colours = JSON.parse(toExpand[0].parentElement.dataset.colors);
    let full = toExpand[0].parentElement.children[0];
    let leftHalf = toExpand[0].parentElement.children[1];
    let rightHalf = toExpand[0].parentElement.children[2];
    let topHalf = toExpand[0].parentElement.children[3];
    let bottomHalf = toExpand[0].parentElement.children[4];
    let topLeftQuarter = toExpand[0].parentElement.children[5];
    let topRightQuarter = toExpand[0].parentElement.children[6];
    let bottomLeftQuarter = toExpand[0].parentElement.children[7];
    let bottomRightQuarter = toExpand[0].parentElement.children[8];

    function grow(to, from) {
        if (!from.style.backgroundColor) return;
        to.style.transition = 'none';
        ['position', 'left', 'top', 'width', 'height', 'borderRadius'].forEach(p => to.style[p] = '');
        let parentRect = to.parentElement.getBoundingClientRect();
        let toRect = to.getBoundingClientRect();
        let fromRect = from.getBoundingClientRect();
        let areaLeft = toRect.left - parentRect.left;
        let areaTop = toRect.top - parentRect.top;

        to.style.position = 'absolute';
        to.style.borderRadius = '0';
        to.style.left = (fromRect.left - parentRect.left - areaLeft) + 'px';
        to.style.top = (fromRect.top - parentRect.top - areaTop) + 'px';
        to.style.width = fromRect.width + 'px';
        to.style.height = fromRect.height + 'px';
        to.style.background = from.style.backgroundColor;
        from.style.backgroundColor = '';
        to.offsetHeight;
        to.style.transition = 'all 0.3s ease';
        to.style.left = '0px';
        to.style.top = '0px';
        to.style.width = toRect.width + 'px';
        to.style.height = toRect.height + 'px';

        to.addEventListener('transitionend', () => {
            ['transition', 'position', 'left', 'top', 'width', 'height', 'borderRadius']
                .forEach(p => to.style[p] = '');
        }, { once: true });
        document.querySelectorAll('.innerPlace').forEach(updateInnerPlaceDataset);
    }

    if (toExpand.length == 1) {
        grow(full, toExpand[0]);
    } else if (toExpand.length == 2) {
        if (colours.topLeft == colours.topRight && colours.topRight != 'none') {
            if (colours.bottomLeft == 'none') {
                grow(bottomHalf, bottomRightQuarter);
            } else grow(bottomHalf, bottomLeftQuarter);
        }
        if (colours.bottomLeft == colours.bottomRight && colours.bottomLeft != 'none') {
            if (colours.topLeft == 'none') {
                grow(topHalf, topRightQuarter);
            } else grow(topHalf, topLeftQuarter);
        }
        if (colours.topLeft == colours.bottomLeft && colours.topLeft != 'none') {
            if (colours.topRight == 'none') {
                grow(rightHalf, bottomRightQuarter);
            } else grow(rightHalf, topRightQuarter);
        }
        if (colours.bottomRight == colours.topRight && colours.bottomRight != 'none') {
            if (colours.topLeft == 'none') {
                grow(leftHalf, bottomLeftQuarter);
            } else grow(leftHalf, topLeftQuarter);
        }

        if (colours.topLeft == colours.topRight && colours.topLeft == 'none') {
            grow(leftHalf, bottomLeftQuarter);
            grow(rightHalf, bottomRightQuarter);
        }
        if (colours.bottomLeft == colours.bottomRight && colours.bottomLeft == 'none') {
            grow(leftHalf, topLeftQuarter);
            grow(rightHalf, topRightQuarter);
        }
        if (colours.topLeft == colours.bottomLeft && colours.topLeft == 'none') {
            grow(topHalf, topRightQuarter);
            grow(bottomHalf, bottomRightQuarter);
        }
        if (colours.topRight == colours.bottomRight && colours.topRight == 'none') {
            grow(topHalf, topLeftQuarter);
            grow(bottomHalf, bottomLeftQuarter);
        }

        if (colours.topLeft == colours.bottomRight && colours.topLeft == 'none') {
            if (Math.random() < 0.5) {
                grow(topHalf, topRightQuarter);
                grow(bottomHalf, bottomLeftQuarter);
            } else {
                grow(leftHalf, bottomLeftQuarter);
                grow(rightHalf, topRightQuarter);
            }
        }
        if (colours.topRight == colours.bottomLeft && colours.topRight == 'none') {
            if (Math.random() < 0.5) {
                grow(topHalf, topLeftQuarter);
                grow(bottomHalf, bottomRightQuarter);
            } else {
                grow(leftHalf, topLeftQuarter);
                grow(rightHalf, bottomRightQuarter)
            }
        }
    } else if (toExpand.length == 3) {
        if (colours.topLeft == 'none') {
            if (Math.random() < 0.5) {
                grow(leftHalf, bottomLeftQuarter);
            } else grow(topHalf, topRightQuarter);
        }
        if (colours.topRight == 'none') {
            if (Math.random() < 0.5) {
                grow(rightHalf, bottomRightQuarter);
            } else grow(topHalf, topLeftQuarter);
        }
        if (colours.bottomLeft == 'none') {
            if (Math.random() < 0.5) {
                grow(bottomHalf, bottomRightQuarter);
            } else grow(leftHalf, topLeftQuarter);
        }
        if (colours.bottomRight == 'none') {
            if (Math.random() < 0.5) {
                grow(rightHalf, topRightQuarter);
            } else grow(bottomHalf, bottomLeftQuarter);
        }
    }
}

function boardIsFull() {
    for (let i = 0; i < 16; i++) {
        if (!document.getElementById(`box${i}`).children[0]) return false;
    }
    return true;
}

function checkGameOver() {
    if (gameOver) return;
    if (slidingElements.size > 0 || finishTimer !== null) return;
    document.querySelectorAll('.innerPlace').forEach(updateInnerPlaceDataset);
    if (boardIsFull()) {
        gameOver = true;
        document.getElementById('scoreText').innerText = score;
        if (score > bestScore) {
            bestScore = score;
            localStorage.setItem("bestScore", score);
        }
        document.getElementById('bestScoreText').innerText = bestScore;
        document.getElementById("gameOver").classList.add("show");
        document.getElementById("gameOver").classList.remove("hide");
    }
}

function resetGame() {
    clearTimeout(finishTimer);
    clearTimeout(scoreTimer);
    finishTimer = null;
    scoreTimer = null;
    slidingElements.clear();
    isDragging = false;
    currentInner = undefined;
    currentPlace = undefined;
    hoverOver = undefined;
    gameOver = false;
    score = 0;
    displayedScore = 0;
    chain = 1;
    colours = [...defaultColours];
    startingNumbers = [...defaultStartingNumbers];
    document.querySelectorAll('.innerPlace').forEach(el => el.remove());
    document.getElementById('score').textContent = 0;
    createInnerPlace(document.getElementById('place0'), false);
    createInnerPlace(document.getElementById('place1'), false);
    createInnerPlace(document.getElementById('place2'), false);
    document.getElementById('gameOver').classList.add("hide");
    document.getElementById('gameOver').classList.remove("show");
}
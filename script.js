const canvas = document.getElementById("heartCanvas");
const ctx = canvas.getContext("2d");

const restartBtn = document.getElementById("restartBtn");

const CONFIG = {
    text: "I L Y",
    fontSize: 10,
    gap: 14,
    duration: 5000,
    depth: 1,
    depthX: 1,
    depthY: 1,
    textColor: "#ff91ad",
    depthColor: "#9c3153",
    glow: 4
};

let width = 0;
let height = 0;
let dpr = 1;

function resizeCanvas() {
    dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    width = canvas.clientWidth;
    height = canvas.clientHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );
}

resizeCanvas();

window.addEventListener(
    "resize",
    () => {
        resizeCanvas();
        buildHeartPath();
        restart();
    }
);

function heartEquation(t) {
    const x =
        16 *
        Math.pow(
            Math.sin(t),
            3
        );

    const y =
        13 * Math.cos(t)
        -
        5 * Math.cos(2 * t)
        -
        2 * Math.cos(3 * t)
        -
        Math.cos(4 * t);

    return {
        x: x,
        y: -y
    };
}

function getHeartBounds() {
    let minX = Infinity;
    let maxX = -Infinity;

    let minY = Infinity;
    let maxY = -Infinity;

    for (
        let i = 0;
        i <= 2000;
        i++
    ) {
        const t =
            (i / 2000) *
            Math.PI *
            2;

        const p =
            heartEquation(t);

        minX = Math.min(
            minX,
            p.x
        );

        maxX = Math.max(
            maxX,
            p.x
        );

        minY = Math.min(
            minY,
            p.y
        );

        maxY = Math.max(
            maxY,
            p.y
        );
    }

    return {
        minX,
        maxX,
        minY,
        maxY
    };
}

const bounds =
    getHeartBounds();

function convertPoint(point) {
    const originalWidth =
        bounds.maxX -
        bounds.minX;

    const originalHeight =
        bounds.maxY -
        bounds.minY;

    const availableWidth =
        width * 0.76;

    const availableHeight =
        height * 0.78;

    const scale =
        Math.min(
            availableWidth / originalWidth,
            availableHeight / originalHeight
        );

    return {
        x:
            width / 2 +
            (
                point.x -
                (
                    bounds.minX +
                    bounds.maxX
                ) / 2
            ) *
            scale,

        y:
            height / 2 +
            (
                point.y -
                (
                    bounds.minY +
                    bounds.maxY
                ) / 2
            ) *
            scale
    };
}

let heartPath = [];

let totalLength = 0;

const SAMPLE_COUNT = 3000;

function buildHeartPath() {
    heartPath = [];

    totalLength = 0;

    let previous = null;

    for (
        let i = 0;
        i <= SAMPLE_COUNT;
        i++
    ) {
        const t =
            (
                i /
                SAMPLE_COUNT
            ) *
            Math.PI *
            2;

        const raw =
            heartEquation(t);

        const point =
            convertPoint(raw);

        if (previous !== null) {
            const dx =
                point.x -
                previous.x;

            const dy =
                point.y -
                previous.y;

            const distance =
                Math.sqrt(
                    dx * dx +
                    dy * dy
                );

            totalLength +=
                distance;
        }

        heartPath.push({
            x: point.x,
            y: point.y,
            t: t,
            length: totalLength
        });

        previous = point;
    }
}

buildHeartPath();

function pointAtDistance(distance) {
    if (distance <= 0) {
        return heartPath[0];
    }

    if (
        distance >= totalLength
    ) {
        return heartPath[
            heartPath.length - 1
        ];
    }

    let low = 0;

    let high =
        heartPath.length - 1;

    while (low < high) {
        const middle =
            Math.floor(
                (low + high) / 2
            );

        if (
            heartPath[middle].length <
            distance
        ) {
            low =
                middle + 1;
        } else {
            high =
                middle;
        }
    }

    const current =
        heartPath[low];

    const previous =
        heartPath[
            Math.max(
                0,
                low - 1
            )
        ];

    const segment =
        current.length -
        previous.length;

    const ratio =
        segment === 0
            ? 0
            : (
                distance -
                previous.length
            ) /
            segment;

    return {
        x:
            previous.x +
            (
                current.x -
                previous.x
            ) *
            ratio,

        y:
            previous.y +
            (
                current.y -
                previous.y
            ) *
            ratio
    };
}

function getAngle(distance) {
    const before =
        pointAtDistance(
            Math.max(
                0,
                distance - 2
            )
        );

    const after =
        pointAtDistance(
            Math.min(
                totalLength,
                distance + 2
            )
        );

    return Math.atan2(
        after.y -
        before.y,

        after.x -
        before.x
    );
}

function drawLovePhrase(
    x,
    y,
    angle,
    opacity
) {
    ctx.save();

    ctx.translate(
        x,
        y
    );

    ctx.rotate(
        angle
    );

    ctx.textAlign =
        "center";

    ctx.textBaseline =
        "middle";

    ctx.font =
        `600 ${CONFIG.fontSize}px Arial`;

    if (
        CONFIG.depth > 0
    ) {
        ctx.fillStyle =
            `rgba(156,49,83,${opacity})`;

        ctx.fillText(
            CONFIG.text,
            CONFIG.depthX,
            CONFIG.depthY
        );
    }

    ctx.shadowColor =
        `rgba(255,110,145,${opacity})`;

    ctx.shadowBlur =
        CONFIG.glow;

    ctx.fillStyle =
        `rgba(255,145,173,${opacity})`;

    ctx.fillText(
        CONFIG.text,
        0,
        0
    );

    ctx.restore();
}

function getPhraseSpacing() {
    ctx.save();

    ctx.font =
        `600 ${CONFIG.fontSize}px Arial`;

    const textWidth =
        ctx.measureText(
            CONFIG.text
        ).width;

    ctx.restore();

    return (
        textWidth +
        CONFIG.gap
    );
}

function drawHeart(progress) {
    ctx.clearRect(
        0,
        0,
        width,
        height
    );

    const visibleLength =
        totalLength *
        progress;

    const spacing =
        getPhraseSpacing();

    for (
        let distance = 0;

        distance <= visibleLength;

        distance += spacing
    ) {
        const point =
            pointAtDistance(
                distance
            );

        const angle =
            getAngle(
                distance
            );

        const distanceFromEnd =
            visibleLength -
            distance;

        const opacity =
            Math.min(
                1,
                distanceFromEnd / 18
            );

        drawLovePhrase(
            point.x,
            point.y,
            angle,
            opacity
        );
    }

    if (
        progress < 1
    ) {
        const tip =
            pointAtDistance(
                visibleLength
            );

        drawBloomTip(
            tip.x,
            tip.y
        );
    }
}

function drawBloomTip(
    x,
    y
) {
    const gradient =
        ctx.createRadialGradient(
            x,
            y,
            0,
            x,
            y,
            18
        );

    gradient.addColorStop(
        0,
        "rgba(255,255,255,1)"
    );

    gradient.addColorStop(
        0.2,
        "rgba(255,160,180,0.95)"
    );

    gradient.addColorStop(
        1,
        "rgba(255,90,130,0)"
    );

    ctx.fillStyle =
        gradient;

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        18,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle =
        "#ffffff";

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        2,
        0,
        Math.PI * 2
    );

    ctx.fill();
}

let progress = 0;

let startTime = null;

let animationId = null;

function animate(timestamp) {
    if (
        startTime === null
    ) {
        startTime =
            timestamp;
    }

    const elapsed =
        timestamp -
        startTime;

    const rawProgress =
        Math.min(
            elapsed /
            CONFIG.duration,
            1
        );

    progress =
        1 -
        Math.pow(
            1 - rawProgress,
            2.7
        );

    drawHeart(
        progress
    );

    if (
        rawProgress < 1
    ) {
        animationId =
            requestAnimationFrame(
                animate
            );
    }
}

function restart() {
    if (
        animationId !== null
    ) {
        cancelAnimationFrame(
            animationId
        );
    }

    progress = 0;

    startTime = null;

    animationId =
        requestAnimationFrame(
            animate
        );
}

restartBtn.addEventListener(
    "click",
    restart
);

restart();
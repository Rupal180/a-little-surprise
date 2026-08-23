const nameElement =
    document.getElementById("name");

const yesBtn =
    document.getElementById("yesBtn");

const noBtn =
    document.getElementById("noBtn");


const personName =
    prompt("Enter the person's name");


if (
    personName &&
    personName.trim() !== ""
) {

    nameElement.textContent =
        personName.trim();

} else {

    nameElement.textContent =
        "Handsome";
}


yesBtn.addEventListener(
    "click",
    function () {

        yesBtn.classList.add(
            "loading"
        );

        yesBtn.innerHTML =
            "Opening <span>♥</span>";

        setTimeout(
            function () {

                window.location.href =
                    "welcome.html";

            },
            700
        );
    }
);


noBtn.addEventListener(
    "click",
    function () {

        noBtn.textContent =
            "Are you sure? 🥺";

        setTimeout(
            function () {

                noBtn.textContent =
                    "Maybe later";

            },
            1800
        );
    }
);
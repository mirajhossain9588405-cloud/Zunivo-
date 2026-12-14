
function generateQR() {
    const text = document.getElementById("qrText").value.trim();
    const output = document.getElementById("qrOutput");

    if (text === "") {
        alert("Please enter some text or a URL!");
        return;
    }

    output.innerHTML = "";

    const qrImage = document.createElement("img");
    qrImage.alt = "Generated QR Code";

    const qrURL =
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
        encodeURIComponent(text);

    qrImage.src = qrURL;
    output.appendChild(qrImage);

    const downloadButton = document.createElement("button");
    downloadButton.textContent = "Download QR Code";
    downloadButton.type = "button";

    downloadButton.onclick = async function () {
        try {
            downloadButton.textContent = "Downloading...";

            const response = await fetch(qrURL);

            if (!response.ok) {
                throw new Error("Download failed");
            }

            const blob = await response.blob();
            const imageURL = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = imageURL;
            link.download = "ZUNIVO-QR-Code.png";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(imageURL), 2000);

            downloadButton.textContent = "Download QR Code";
        } catch (error) {
            alert("Download failed. Please try again.");
            downloadButton.textContent = "Download QR Code";
        }
    };

    output.appendChild(downloadButton);
}


// QR CODE GENERATOR

function generateQR() {
    const text = document.getElementById("qrText").value.trim();
    const output = document.getElementById("qrOutput");

    if (!text) {
        alert("Please enter some text or a URL!");
        return;
    }

    output.innerHTML = "";

    const qrURL =
        "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" +
        encodeURIComponent(text);

    const qrImage = document.createElement("img");
    qrImage.src = qrURL;
    qrImage.alt = "Generated QR Code";
    output.appendChild(qrImage);

    const downloadButton = document.createElement("button");
    downloadButton.textContent = "Download QR Code";
    downloadButton.type = "button";

    downloadButton.onclick = async function () {
        try {
            downloadButton.textContent = "Downloading...";

            const response = await fetch(qrURL);
            if (!response.ok) throw new Error("Download failed");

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


// WORD COUNTER

const wordInput = document.getElementById("wordInput");

if (wordInput) {
    wordInput.addEventListener("input", function () {
        const text = wordInput.value;
        const trimmedText = text.trim();

        const words = trimmedText
            ? trimmedText.split(/\s+/).length
            : 0;

        const characters = text.length;
        let withoutSpaces = 0;

for (let i = 0; i < text.length; i++) {
    if (text[i] !== " " && text[i] !== "\n" && text[i] !== "\t" && text[i] !== "\r") {
        withoutSpaces++;
    }
}

        let sentences = 0;

if (trimmedText.length > 0) {
    const sentenceList = trimmedText.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g);
    sentences = sentenceList ? sentenceList.length : 1;
}

        const readingSeconds = Math.ceil(words / 200 * 60);

        document.getElementById("wordCount").textContent = words;
        document.getElementById("charCount").textContent = characters;
        document.getElementById("noSpaceCount").textContent = withoutSpaces;
        document.getElementById("sentenceCount").textContent = sentences;

        document.getElementById("readingTime").textContent =
            readingSeconds < 60
                ? readingSeconds + " sec"
                : Math.ceil(readingSeconds / 60) + " min";
    });
}

// IMAGE TO PDF CONVERTER

const imageFiles = document.getElementById("imageFiles");
const imagePreview = document.getElementById("imagePreview");
const convertPDF = document.getElementById("convertPDF");
const pdfStatus = document.getElementById("pdfStatus");

let imagePreviewURLs = [];

if (imageFiles && imagePreview && convertPDF && pdfStatus) {

    imageFiles.addEventListener("change", function () {

        // Remove previous preview URLs
        imagePreviewURLs.forEach(function (url) {
            URL.revokeObjectURL(url);
        });

        imagePreviewURLs = [];
        imagePreview.innerHTML = "";

        const files = Array.from(imageFiles.files);
        let imageCount = 0;

        files.forEach(function (file) {

            if (!file.type.startsWith("image/")) return;

            const img = document.createElement("img");
            const imageURL = URL.createObjectURL(file);

            imagePreviewURLs.push(imageURL);

            img.src = imageURL;
            img.alt = file.name;
            img.style.width = "100px";
            img.style.margin = "8px";
            img.style.borderRadius = "8px";

            imagePreview.appendChild(img);

            imageCount++;
        });

        pdfStatus.textContent =
            imageCount + " image(s) selected.";
    });

    convertPDF.addEventListener("click", async function () {

        const files = Array.from(imageFiles.files);

        const validFiles = files.filter(function (file) {
            return file.type.startsWith("image/");
        });

        if (validFiles.length === 0) {
            alert("Please select at least one image!");
            return;
        }

        if (!window.PDFLib) {
            alert("PDF library not loaded. Check your internet connection.");
            return;
        }

        try {

            convertPDF.disabled = true;
            convertPDF.textContent = "Creating PDF...";

            const { PDFDocument } = PDFLib;
            const pdfDoc = await PDFDocument.create();

            for (const file of validFiles) {

                const imageURL = URL.createObjectURL(file);

                try {

                    const image = new Image();

                    await new Promise((resolve, reject) => {
                        image.onload = resolve;
                        image.onerror = reject;
                        image.src = imageURL;
                    });

                    const canvas = document.createElement("canvas");

                    canvas.width = image.naturalWidth;
                    canvas.height = image.naturalHeight;

                    const ctx = canvas.getContext("2d");

                    if (!ctx) {
                        throw new Error("Canvas is not supported.");
                    }

                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);

                    ctx.drawImage(image, 0, 0);

                    const pngData = await fetch(
                        canvas.toDataURL("image/png")
                    ).then(response => response.arrayBuffer());

                    const pdfImage = await pdfDoc.embedPng(pngData);

                    const pageWidth = 595.28;
                    const pageHeight = 841.89;
                    const margin = 30;

                    const scale = Math.min(
                        (pageWidth - margin * 2) / pdfImage.width,
                        (pageHeight - margin * 2) / pdfImage.height
                    );

                    const width = pdfImage.width * scale;
                    const height = pdfImage.height * scale;

                    const page = pdfDoc.addPage([
                        pageWidth,
                        pageHeight
                    ]);

                    page.drawImage(pdfImage, {
                        x: (pageWidth - width) / 2,
                        y: (pageHeight - height) / 2,
                        width,
                        height
                    });

                } finally {
                    URL.revokeObjectURL(imageURL);
                }
            }

            const pdfBytes = await pdfDoc.save();

            const blob = new Blob([pdfBytes], {
                type: "application/pdf"
            });

            const downloadURL = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = downloadURL;
            link.download = "ZUNIVO-Images.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(function () {
                URL.revokeObjectURL(downloadURL);
            }, 5000);

            pdfStatus.textContent = "PDF created successfully!";

        } catch (error) {

            console.error(error);

            pdfStatus.textContent =
                "Something went wrong. Please try again.";

        } finally {

            convertPDF.disabled = false;
            convertPDF.textContent = "Convert to PDF";
        }
    });
}

// PDF MERGE TOOL

const pdfFilesInput = document.getElementById("pdfFiles");
const pdfFileList = document.getElementById("pdfFileList");
const mergePDFButton = document.getElementById("mergePDF");
const mergeStatus = document.getElementById("mergeStatus");

if (pdfFilesInput && pdfFileList && mergePDFButton && mergeStatus) {

    pdfFilesInput.addEventListener("change", function () {
        pdfFileList.innerHTML = "";

        const files = Array.from(pdfFilesInput.files);

        files.forEach(function (file) {
            const item = document.createElement("p");
            item.textContent = "📄 " + file.name;
            pdfFileList.appendChild(item);
        });

        mergeStatus.textContent =
            files.length + " PDF file(s) selected.";
    });

    mergePDFButton.addEventListener("click", async function () {

        const files = Array.from(pdfFilesInput.files);

        if (files.length < 2) {
            alert("Please select at least 2 PDF files!");
            return;
        }

        if (!window.PDFLib) {
            alert("PDF library not loaded. Check your internet connection.");
            return;
        }

        try {
            mergePDFButton.disabled = true;
            mergePDFButton.textContent = "Merging PDFs...";

            const { PDFDocument } = PDFLib;
            const mergedPDF = await PDFDocument.create();

            for (const file of files) {
                const bytes = await file.arrayBuffer();
                const sourcePDF = await PDFDocument.load(bytes);

                const pages = await mergedPDF.copyPages(
                    sourcePDF,
                    sourcePDF.getPageIndices()
                );

                pages.forEach(function (page) {
                    mergedPDF.addPage(page);
                });
            }

            const pdfBytes = await mergedPDF.save();

            const blob = new Blob([pdfBytes], {
                type: "application/pdf"
            });

            const downloadURL = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = downloadURL;
            link.download = "ZUNIVO-Merged.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(function () {
                URL.revokeObjectURL(downloadURL);
            }, 5000);

            mergeStatus.textContent =
                "PDF files merged successfully!";

        } catch (error) {
            console.error(error);
            mergeStatus.textContent =
                "Error merging PDFs. Please check your files.";
        } finally {
            mergePDFButton.disabled = false;
            mergePDFButton.textContent = "Merge PDF Files";
        }
    });
}

// PDF SPLIT TOOL

const splitPDFFile = document.getElementById("splitPDFFile");
const splitPages = document.getElementById("splitPages");
const splitPDFButton = document.getElementById("splitPDFButton");
const splitStatus = document.getElementById("splitStatus");

if (splitPDFFile && splitPages && splitPDFButton && splitStatus) {

    splitPDFButton.addEventListener("click", async function () {

        const file = splitPDFFile.files[0];
        const pageInput = splitPages.value.trim();

        if (!file) {
            alert("Please select a PDF file!");
            return;
        }

        if (!pageInput) {
            alert("Please enter page numbers!");
            return;
        }

        if (!window.PDFLib) {
            alert("PDF library not loaded!");
            return;
        }

        try {
            splitPDFButton.disabled = true;
            splitPDFButton.textContent = "Splitting PDF...";

            const { PDFDocument } = PDFLib;

            const sourceBytes = await file.arrayBuffer();
            const sourcePDF = await PDFDocument.load(sourceBytes);

            const totalPages = sourcePDF.getPageCount();
            const selectedPages = new Set();

            const parts = pageInput.split(",");

            for (const part of parts) {
                const value = part.trim();

                if (/^\d+$/.test(value)) {
                    const page = Number(value);

                    if (page < 1 || page > totalPages) {
                        throw new Error("Page number is out of range.");
                    }

                    selectedPages.add(page - 1);

                } else if (/^\d+\s*-\s*\d+$/.test(value)) {

                    const [start, end] = value.split("-").map(Number);

                    if (
                        start < 1 ||
                        end > totalPages ||
                        start > end
                    ) {
                        throw new Error("Invalid page range.");
                    }

                    for (let i = start; i <= end; i++) {
                        selectedPages.add(i - 1);
                    }

                } else {
                    throw new Error("Invalid page format.");
                }
            }

            const outputPDF = await PDFDocument.create();

            const pageIndexes = Array.from(selectedPages).sort(
                (a, b) => a - b
            );

            const copiedPages = await outputPDF.copyPages(
                sourcePDF,
                pageIndexes
            );

            copiedPages.forEach(page => outputPDF.addPage(page));

            const outputBytes = await outputPDF.save();

            const blob = new Blob([outputBytes], {
                type: "application/pdf"
            });

            const downloadURL = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = downloadURL;
            link.download = "ZUNIVO-Split.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();

            setTimeout(() => URL.revokeObjectURL(downloadURL), 5000);

            splitStatus.textContent =
                "Successfully extracted " + pageIndexes.length + " page(s)!";

        } catch (error) {
            console.error(error);
            splitStatus.textContent =
                "Error: " + error.message;
        } finally {
            splitPDFButton.disabled = false;
            splitPDFButton.textContent = "Split PDF";
        }
    });
}

// IMAGE COMPRESSOR

const compressImage = document.getElementById("compressImage");
const compressPreview = document.getElementById("compressPreview");
const qualityRange = document.getElementById("qualityRange");
const qualityValue = document.getElementById("qualityValue");
const compressButton = document.getElementById("compressButton");
const compressStatus = document.getElementById("compressStatus");

let selectedImage = null;
let compressPreviewURL = null;

compressImage.addEventListener("change", function () {
    const file = compressImage.files[0];

    selectedImage = file || null;
    compressPreview.innerHTML = "";
    compressStatus.textContent = "";

    if (compressPreviewURL) {
        URL.revokeObjectURL(compressPreviewURL);
        compressPreviewURL = null;
    }

    if (!file) return;

    compressPreviewURL = URL.createObjectURL(file);

    const img = document.createElement("img");
    img.src = compressPreviewURL;
    img.alt = "Selected image";
    img.style.maxWidth = "200px";
    img.style.borderRadius = "10px";

    compressPreview.appendChild(img);

    compressStatus.textContent =
        "Original size: " + (file.size / 1024).toFixed(2) + " KB";
});

qualityRange.addEventListener("input", function () {
    qualityValue.textContent = qualityRange.value + "%";
});

compressButton.addEventListener("click", function () {

    const file = selectedImage;

    if (!file) {
        alert("Please select an image first!");
        return;
    }

    compressButton.disabled = true;
    compressButton.textContent = "Compressing...";

    function finishCompression() {
        compressButton.disabled = false;
        compressButton.textContent = "Compress Image";
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        const img = new Image();

        img.onload = function () {

            try {
                const canvas = document.createElement("canvas");
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;

                const ctx = canvas.getContext("2d");

                if (!ctx) {
                    throw new Error("Canvas is not supported.");
                }

                ctx.drawImage(img, 0, 0);

                const quality = Number(qualityRange.value) / 100;

                const outputType =
                    file.type === "image/png"
                        ? "image/png"
                        : "image/jpeg";

                canvas.toBlob(function (blob) {

                    try {
                        if (!blob) {
                            compressStatus.textContent =
                                "Compression failed. Try another image.";
                            return;
                        }

                        const url = URL.createObjectURL(blob);
                        const link = document.createElement("a");

                        link.href = url;
                        link.download =
                            "ZUNIVO-Compressed." +
                            (outputType === "image/png" ? "png" : "jpg");

                        document.body.appendChild(link);
                        link.click();
                        link.remove();

                        const originalSize = file.size / 1024;
                        const newSize = blob.size / 1024;

                        const difference = originalSize > 0
                            ? ((originalSize - newSize) / originalSize) * 100
                            : 0;

                        compressStatus.textContent =
                            "Original: " + originalSize.toFixed(2) +
                            " KB | Compressed: " + newSize.toFixed(2) +
                            " KB | Size change: " + difference.toFixed(1) + "%";

                        setTimeout(function () {
                            URL.revokeObjectURL(url);
                        }, 5000);

                    } catch (error) {
                        console.error(error);
                        compressStatus.textContent =
                            "Unable to download compressed image.";
                    } finally {
                        finishCompression();
                    }

                }, outputType, quality);

            } catch (error) {
                console.error(error);
                compressStatus.textContent = "Something went wrong.";
                finishCompression();
            }
        };

        img.onerror = function () {
            compressStatus.textContent = "Unable to read this image.";
            finishCompression();
        };

        img.src = event.target.result;
    };

    reader.onerror = function () {
        compressStatus.textContent = "Unable to read this file.";
        finishCompression();
    };

    reader.readAsDataURL(file);
});

// IMAGE RESIZER

const resizeImage = document.getElementById("resizeImage");
const resizePreview = document.getElementById("resizePreview");
const resizeWidth = document.getElementById("resizeWidth");
const resizeHeight = document.getElementById("resizeHeight");
const keepRatio = document.getElementById("keepRatio");
const resizeButton = document.getElementById("resizeButton");
const resizeStatus = document.getElementById("resizeStatus");

let resizeSelectedImage = null;
let resizeOriginalWidth = 0;
let resizeOriginalHeight = 0;
let resizePreviewURL = null;

if (
    resizeImage && resizePreview && resizeWidth &&
    resizeHeight && keepRatio && resizeButton && resizeStatus
) {

    resizeImage.addEventListener("change", function () {

        const file = resizeImage.files[0];

        resizeSelectedImage = file || null;
        resizePreview.innerHTML = "";
        resizeStatus.textContent = "";

        resizeOriginalWidth = 0;
        resizeOriginalHeight = 0;

        if (resizePreviewURL) {
            URL.revokeObjectURL(resizePreviewURL);
            resizePreviewURL = null;
        }

        if (!file) return;

        resizePreviewURL = URL.createObjectURL(file);

        const img = document.createElement("img");

        img.src = resizePreviewURL;
        img.alt = "Selected image";
        img.style.maxWidth = "200px";
        img.style.borderRadius = "10px";

        img.onload = function () {

            resizeOriginalWidth = img.naturalWidth;
            resizeOriginalHeight = img.naturalHeight;

            resizeWidth.value = resizeOriginalWidth;
            resizeHeight.value = resizeOriginalHeight;

            resizePreview.appendChild(img);

            resizeStatus.textContent =
                "Original: " + resizeOriginalWidth +
                " × " + resizeOriginalHeight + " px";
        };

        img.onerror = function () {
            resizeStatus.textContent = "Unable to read this image.";
        };
    });

    resizeWidth.addEventListener("input", function () {

        if (keepRatio.checked && resizeOriginalWidth > 0) {

            const width = Number(resizeWidth.value);

            resizeHeight.value = width > 0
                ? Math.round(
                    width * resizeOriginalHeight / resizeOriginalWidth
                )
                : "";
        }
    });

    resizeHeight.addEventListener("input", function () {

        if (keepRatio.checked && resizeOriginalHeight > 0) {

            const height = Number(resizeHeight.value);

            resizeWidth.value = height > 0
                ? Math.round(
                    height * resizeOriginalWidth / resizeOriginalHeight
                )
                : "";
        }
    });

    resizeButton.addEventListener("click", function () {

        const file = resizeSelectedImage;

        if (!file) {
            alert("Please select an image first!");
            return;
        }

        const width = Number(resizeWidth.value);
        const height = Number(resizeHeight.value);

        if (
            !Number.isInteger(width) ||
            !Number.isInteger(height) ||
            width < 1 ||
            height < 1 ||
            width > 10000 ||
            height > 10000 ||
            width * height > 25000000
        ) {
            alert("Enter valid dimensions. Maximum total size is 25 megapixels.");
            return;
        }

        resizeButton.disabled = true;
        resizeButton.textContent = "Resizing...";

        function finishResizing() {
            resizeButton.disabled = false;
            resizeButton.textContent = "Resize Image";
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            const img = new Image();

            img.onload = function () {

                try {

                    const canvas = document.createElement("canvas");

                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext("2d");

                    if (!ctx) {
                        throw new Error("Canvas is not supported.");
                    }

                    ctx.drawImage(img, 0, 0, width, height);

                    const outputType =
                        file.type === "image/png"
                            ? "image/png"
                            : "image/jpeg";

                    canvas.toBlob(function (blob) {

                        try {

                            if (!blob) {
                                resizeStatus.textContent =
                                    "Resizing failed. Try another image.";
                                return;
                            }

                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");

                            link.href = url;

                            link.download =
                                "ZUNIVO-Resized." +
                                (outputType === "image/png" ? "png" : "jpg");

                            document.body.appendChild(link);
                            link.click();
                            link.remove();

                            resizeStatus.textContent =
                                "Image resized successfully! New size: " +
                                width + " × " + height + " px";

                            setTimeout(function () {
                                URL.revokeObjectURL(url);
                            }, 5000);

                        } catch (error) {

                            console.error(error);

                            resizeStatus.textContent =
                                "Unable to download resized image.";

                        } finally {
                            finishResizing();
                        }

                    }, outputType, 0.92);

                } catch (error) {

                    console.error(error);

                    resizeStatus.textContent = "Something went wrong.";

                    finishResizing();
                }
            };

            img.onerror = function () {

                resizeStatus.textContent = "Unable to read this image.";

                finishResizing();
            };

            img.src = event.target.result;
        };

        reader.onerror = function () {

            resizeStatus.textContent = "Unable to read this file.";

            finishResizing();
        };

        reader.readAsDataURL(file);
    });
}


// IMAGE CONVERTER

const convertImageInput = document.getElementById("convertImage");
const convertPreview = document.getElementById("convertPreview");
const imageFormat = document.getElementById("imageFormat");
const convertImageButton = document.getElementById("convertImageButton");
const convertImageStatus = document.getElementById("convertImageStatus");

let convertSelectedImage = null;
let convertPreviewURL = null;

if (
    convertImageInput &&
    convertPreview &&
    imageFormat &&
    convertImageButton &&
    convertImageStatus
) {

    convertImageInput.addEventListener("change", function () {

        convertSelectedImage = convertImageInput.files[0] || null;
        convertPreview.innerHTML = "";
        convertImageStatus.textContent = "";

        if (convertPreviewURL) {
            URL.revokeObjectURL(convertPreviewURL);
            convertPreviewURL = null;
        }

        if (!convertSelectedImage) return;

        const file = convertSelectedImage;

        convertPreviewURL = URL.createObjectURL(file);

        const img = document.createElement("img");

        img.src = convertPreviewURL;
        img.alt = "Selected image";
        img.style.maxWidth = "200px";
        img.style.borderRadius = "10px";

        img.onload = function () {

            convertPreview.appendChild(img);

            convertImageStatus.textContent =
                "Selected: " + file.name;
        };

        img.onerror = function () {

            convertImageStatus.textContent =
                "Unable to open this image.";
        };
    });

    convertImageButton.addEventListener("click", function () {

        const file = convertSelectedImage;

        if (!file) {
            alert("Please select an image first!");
            return;
        }

        const requestedType = imageFormat.value;

        convertImageButton.disabled = true;
        convertImageButton.textContent = "Converting...";

        function finishConversion() {
            convertImageButton.disabled = false;
            convertImageButton.textContent = "Convert Image";
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            const img = new Image();

            img.onload = function () {

                try {

                    const canvas = document.createElement("canvas");

                    canvas.width = img.naturalWidth;
                    canvas.height = img.naturalHeight;

                    const ctx = canvas.getContext("2d");

                    if (!ctx) {
                        throw new Error("Canvas is not supported.");
                    }

                    // White background for JPG.
                    if (requestedType === "image/jpeg") {
                        ctx.fillStyle = "#ffffff";
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                    }

                    ctx.drawImage(img, 0, 0);

                    canvas.toBlob(function (blob) {

                        try {

                            if (!blob) {
                                convertImageStatus.textContent =
                                    "Conversion failed.";
                                return;
                            }

                            const actualType = blob.type || "image/png";

                            const extensions = {
                                "image/jpeg": "jpg",
                                "image/png": "png",
                                "image/webp": "webp"
                            };

                            const extension = extensions[actualType];

                            if (!extension) {
                                convertImageStatus.textContent =
                                    "Unsupported output format.";
                                return;
                            }

                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");

                            link.href = url;
                            link.download =
                                "ZUNIVO-Converted." + extension;

                            document.body.appendChild(link);
                            link.click();
                            link.remove();

                            if (actualType !== requestedType) {

                                convertImageStatus.textContent =
                                    "Your browser did not support the selected format. " +
                                    "Image downloaded as " +
                                    extension.toUpperCase() + ".";

                            } else {

                                convertImageStatus.textContent =
                                    "Image converted successfully to " +
                                    extension.toUpperCase() + "!";
                            }

                            setTimeout(function () {
                                URL.revokeObjectURL(url);
                            }, 5000);

                        } catch (error) {

                            console.error(error);

                            convertImageStatus.textContent =
                                "Unable to download converted image.";

                        } finally {
                            finishConversion();
                        }

                    }, requestedType, 0.92);

                } catch (error) {

                    console.error(error);

                    convertImageStatus.textContent =
                        "Something went wrong.";

                    finishConversion();
                }
            };

            img.onerror = function () {

                convertImageStatus.textContent =
                    "Unable to read this image.";

                finishConversion();
            };

            img.src = event.target.result;
        };

        reader.onerror = function () {

            convertImageStatus.textContent =
                "File reading failed.";

            finishConversion();
        };

        reader.readAsDataURL(file);
    });
}


// TEXT TO SPEECH - SENTENCE RESUME SYSTEM

const ttsText = document.getElementById("ttsText");
const ttsLanguage = document.getElementById("ttsLanguage");
const ttsSpeed = document.getElementById("ttsSpeed");
const ttsSpeedValue = document.getElementById("ttsSpeedValue");
const ttsSpeak = document.getElementById("ttsSpeak");
const ttsPause = document.getElementById("ttsPause");
const ttsResume = document.getElementById("ttsResume");
const ttsStop = document.getElementById("ttsStop");
const ttsStatus = document.getElementById("ttsStatus");

if (
    ttsText && ttsLanguage && ttsSpeed &&
    ttsSpeedValue && ttsSpeak && ttsPause &&
    ttsResume && ttsStop && ttsStatus
) {
    let voices = [];
    let sentences = [];
    let sentenceIndex = 0;
    let paused = false;
    let stopped = false;
    let activeUtterance = null;
    let sessionId = 0;

    function loadVoices() {
        voices = speechSynthesis.getVoices();
        ttsLanguage.innerHTML =
            '<option value="">Default Voice</option>';

        voices.forEach((voice, index) => {
            const option = document.createElement("option");
            option.value = index;
            option.textContent = voice.name + " (" + voice.lang + ")";
            ttsLanguage.appendChild(option);
        });
    }

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;

    ttsSpeed.addEventListener("input", function () {
        ttsSpeedValue.textContent = ttsSpeed.value + "x";
    });

    function speakNext(mySession) {
        if (
            mySession !== sessionId ||
            paused ||
            stopped
        ) return;

        if (sentenceIndex >= sentences.length) {
            ttsStatus.textContent = "Finished speaking.";
            activeUtterance = null;
            return;
        }

        const utterance = new SpeechSynthesisUtterance(
            sentences[sentenceIndex]
        );

        utterance.rate = Number(ttsSpeed.value);

        if (ttsLanguage.value !== "") {
            utterance.voice = voices[Number(ttsLanguage.value)];
        }

        activeUtterance = utterance;

        utterance.onstart = function () {
            if (mySession === sessionId && !paused) {
                ttsStatus.textContent =
                    "Speaking sentence " + (sentenceIndex + 1) +
                    " of " + sentences.length;
            }
        };

        utterance.onend = function () {
            if (mySession !== sessionId) return;

            activeUtterance = null;

            if (!paused && !stopped) {
                sentenceIndex++;
                speakNext(mySession);
            }
        };

        utterance.onerror = function (event) {
            if (mySession !== sessionId) return;

            if (
                event.error !== "canceled" &&
                event.error !== "interrupted"
            ) {
                ttsStatus.textContent =
                    "Speech error: " + event.error;
            }
        };

        speechSynthesis.speak(utterance);
    }

    ttsSpeak.addEventListener("click", function () {
        const text = ttsText.value.trim();

        if (!text) {
            alert("Please enter some text first!");
            return;
        }

        speechSynthesis.cancel();

        sessionId++;
        const mySession = sessionId;

        sentences = text.match(/[^.!?।]+[.!?।]*/g) || [text];
        sentences = sentences.map(s => s.trim()).filter(Boolean);

        sentenceIndex = 0;
        paused = false;
        stopped = false;

        speakNext(mySession);
    });

    ttsPause.addEventListener("click", function () {
        if (activeUtterance && !paused && !stopped) {
            paused = true;
            speechSynthesis.cancel();
            ttsStatus.textContent = "Paused.";
        }
    });

    ttsResume.addEventListener("click", function () {
        if (paused && !stopped) {
            paused = false;
            ttsStatus.textContent = "Resuming...";
            speakNext(sessionId);
        }
    });

    ttsStop.addEventListener("click", function () {
        sessionId++;
        speechSynthesis.cancel();

        paused = false;
        stopped = true;
        sentenceIndex = 0;
        activeUtterance = null;

        ttsStatus.textContent = "Speech stopped.";
    });
}

/* MOBILE MENU */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("active");

        const isOpen = navLinks.classList.contains("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("active");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");
        });
    });
}

/* =================================
   ZUNIVO - TOOL SEARCH
================================= */

const toolSearch = document.getElementById("toolSearch");
const toolSearchButton = document.getElementById("toolSearchButton");
const searchStatus = document.getElementById("searchStatus");
const toolCards = document.querySelectorAll(".tool-card");

function searchTools() {

    const searchText = toolSearch.value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

    let foundCount = 0;

    toolCards.forEach(function(card) {

        const cardText = card.textContent.toLowerCase();

        const searchWords = searchText.split(" ");

        const isMatch = searchWords.every(function(word) {
            return cardText.includes(word);
        });

        if (searchText === "" || isMatch) {
            card.style.display = "";
            foundCount++;
        } else {
            card.style.display = "none";
        }
    });

    if (searchText === "") {
        searchStatus.textContent = "";
        return;
    }

    if (foundCount > 0) {
        searchStatus.textContent =
            foundCount + " tool(s) found.";
    } else {
        searchStatus.textContent =
            "No tools found. Try another search.";
    }

    document.getElementById("tools").scrollIntoView({
        behavior: "smooth"
    });
}

toolSearchButton.addEventListener("click", searchTools);

toolSearch.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchTools();
    }
});

toolSearch.addEventListener("input", function() {
    if (toolSearch.value.trim() === "") {
        toolCards.forEach(card => card.style.display = "");
        searchStatus.textContent = "";
    }
});


// ZUNIVO TOOL POPUP SYSTEM

document.addEventListener("DOMContentLoaded", function () {

    const modal = document.createElement("div");
    modal.className = "tool-modal";

    modal.innerHTML = `
        <div class="tool-modal-content">
            <button class="tool-modal-close" type="button">
                &times;
            </button>
            <div class="tool-modal-body"></div>
        </div>
    `;

    document.body.appendChild(modal);

    const modalBody = modal.querySelector(".tool-modal-body");
    const closeButton = modal.querySelector(".tool-modal-close");

    let currentSection = null;
    let placeholder = null;

    // OPEN TOOL POPUP

    document.querySelectorAll(".tool-card").forEach(card => {

        card.addEventListener("click", function (e) {

            e.preventDefault();

            const targetId = this.getAttribute("href");

            const section = document.querySelector(targetId);

            if (!section || !section.classList.contains("tool-section")) {
                return;
            }

            if (currentSection) {
                return;
            }

            currentSection = section;

            placeholder = document.createComment("Tool Position");

            section.parentNode.insertBefore(placeholder, section);

            modalBody.appendChild(section);

            modal.classList.add("active");

            document.body.style.overflow = "hidden";
        });

    });

    // CLOSE POPUP

    function closePopup() {

        if (!currentSection) return;

        placeholder.parentNode.insertBefore(
            currentSection,
            placeholder
        );

        placeholder.remove();

        currentSection = null;
        placeholder = null;

        modal.classList.remove("active");

        document.body.style.overflow = "";
    }

    closeButton.addEventListener("click", closePopup);

    // CLICK OUTSIDE TO CLOSE

    modal.addEventListener("click", function (e) {

        if (e.target === modal) {
            closePopup();
        }

    });

    // ESCAPE KEY TO CLOSE

    document.addEventListener("keydown", function (e) {

        if (e.key === "Escape" && modal.classList.contains("active")) {
            closePopup();
        }

    });

});

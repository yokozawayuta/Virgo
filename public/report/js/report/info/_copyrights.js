function createCopyRights(defaultShow, colorCode) {
    var copyright = new am4core.Label();
    copyright.text = 'Copyright © Nint Inc. All rights reserved.';
    copyright.fontSize = 15;
    copyright.align = 'right';
    copyright.valign = 'bottom';
    copyright.fill = '#' + colorCode;
    copyright.disabled = defaultShow ? false : true;
    return copyright;
}

function createWatermark(defaultShow, colorCode) {
    var watermark = new am4core.Image();
    watermark.href = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 46.28'%3E%3Cg id='layer2' data-name='layer2'%3E%3Cg id='layer12' data-name='layer11'%3E%3Cpolygon fill='%23" + colorCode + "' points='39.56 10.74 46.11 21.62 59.19 0 20.91 0 20.91 0 0 34.42 6.67 46.17 6.67 46.17 28.24 10.74 39.56 10.74'/%3E%3Cpolygon fill='%23" + colorCode + "' points='52.34 34.59 40.91 34.59 34.41 23.82 20.38 46.17 57.8 46.17 79.48 10.48 72.91 0 52.34 34.59'/%3E%3Cpolygon fill='%23" + colorCode + "' points='133.52 42.52 142.15 42.52 142.15 8.64 133.52 17.25 133.52 42.52'/%3E%3Cpolygon fill='%23" + colorCode + "' points='149.35 10.76 149.35 19.39 157.98 10.76 149.35 10.76'/%3E%3Cpolygon fill='%23" + colorCode + "' points='133.51 3.77 133.51 12.4 142.13 3.77 133.51 3.77'/%3E%3Cpolygon fill='%23" + colorCode + "' points='117.69 14.87 117.69 30.25 96.95 3.85 96.82 3.85 89.83 3.85 89.83 42.52 98.46 42.52 98.46 18.29 117.69 42.52 126.32 42.52 126.32 41.24 126.32 14.87 126.32 3.85 117.69 3.85 117.69 14.87'/%3E%3Cpath fill='%23" + colorCode + "' d='M163.53,10.76h-.08l-14.1,14.07V42.52H158V25h.07c.46-2.93,3.6-3.71,5.41-3.71h0c.72,0,4.31.17,4.77,3.3a15.17,15.17,0,0,1,.14,2.28V42.52H177V27.14a49,49,0,0,0-.23-5.71C175.86,15.08,170.53,10.79,163.53,10.76Z'/%3E%3Cpath fill='%23" + colorCode + "' d='M200,19.12V10.75h-5.23v-7h-8.59v7h-4.66v8.37h4.66V33.59c0,6.92,4.83,12.55,11.73,12.69V37a3.4,3.4,0,0,1-3.14-3.56V19.12Z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";
    watermark.zIndex = 1000;
    watermark.align = 'left';
    watermark.valign = 'bottom';
    watermark.height = 20;
    watermark.disabled = defaultShow ? false : true;
    return watermark;
}

function createFrameWatermark(defaultShow, colorCode) {
    var watermark = new am4core.Image();
    watermark.href = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 206 52.28'%3E%3Cg id='layer_2' data-name='layer2'%3E%3Cg id='layer_1-2' data-name='layer1'%3E%3Cpath fill='%23" + colorCode + "' d='M40.86,16.74l5.68,9.43a3,3,0,0,0,2.57,1.45h0a3,3,0,0,0,2.57-1.45L64.76,4.55A3,3,0,0,0,62.19,0H23.91a3,3,0,0,0-2.57,1.44L.44,35.87a3,3,0,0,0,0,3L7.06,50.65a3,3,0,0,0,2.56,1.52h.05a3,3,0,0,0,2.56-1.44l20.69-34ZM9.67,49.17,3,37.43,23.91,3H62.19L49.11,24.62,42.56,13.74H31.24Z'/%3E%3Cpath fill='%23" + colorCode + "' d='M78.45,1.41A3,3,0,0,0,75.91,0h0a3,3,0,0,0-2.54,1.47L53.63,34.59h-8L40,25.27a3,3,0,0,0-2.55-1.45h0a3,3,0,0,0-2.54,1.41l-14,22.35a3,3,0,0,0,2.54,4.59H60.8a3,3,0,0,0,2.57-1.44L85,15a3,3,0,0,0,0-3.15ZM60.8,49.17H23.38l14-22.35,6.5,10.77H55.34L75.91,3l6.57,10.48Z'/%3E%3Cpath fill='%23" + colorCode + "' d='M146.92,9.23l.29-.29a3,3,0,0,0-2.07-5.17h-8.63a3,3,0,0,0-3,3V15.4a3,3,0,0,0,1.21,2.4l-.32.32a3,3,0,0,0-.88,2.13V45.52a3,3,0,0,0,3,3h8.63a3,3,0,0,0,3-3V11.64A3,3,0,0,0,146.92,9.23ZM136.51,6.77h8.62l-8.62,8.63Zm8.64,38.75h-8.63V20.25l8.63-8.61Z'/%3E%3Cpath fill='%23" + colorCode + "' d='M129.32,3.85h-8.63a3,3,0,0,0-3,3V24.58L102.31,5A3,3,0,0,0,100,3.85H92.83a3,3,0,0,0-3,3V45.52a3,3,0,0,0,3,3h8.63a3,3,0,0,0,3-3V29.89l13.88,17.5a3,3,0,0,0,2.35,1.13h8.63a3,3,0,0,0,3-3V6.85A3,3,0,0,0,129.32,3.85Zm0,14V45.52h-8.63L101.46,21.29V45.52H92.83V6.85H100l20.74,26.4V6.85h8.63Z'/%3E%3Cpath fill='%23" + colorCode + "' d='M203,10.75h-2.23v-4a3,3,0,0,0-3-3h-8.59a3,3,0,0,0-3,3v4h-1.66a3,3,0,0,0-3,3v6c-2.5-5.49-8.07-9-15-9h-.09a3,3,0,0,0-2.12.87l-.72.72A3,3,0,0,0,161,10.76h-8.63a3,3,0,0,0-3,3v8.63A3,3,0,0,0,150.92,25l-.69.68a3,3,0,0,0-.88,2.13V45.52a3,3,0,0,0,3,3H161a3,3,0,0,0,3-3V28.71l0-.19c.17-1.08,2.26-1.17,2.44-1.17h0s1.71,0,1.81.74a12.87,12.87,0,0,1,.12,1.77s0,.05,0,.07V45.52a3,3,0,0,0,3,3H180a3,3,0,0,0,3-3V30.15c0-.47,0-3.47-.19-5.55a3,3,0,0,0,1.68.52h1.66V37.25a3.87,3.87,0,0,0,0,.48c.52,8.21,6.64,14.39,14.64,14.55h.06a3,3,0,0,0,2.1-.86,3,3,0,0,0,.9-2.14V40a3,3,0,0,0-2.81-3c-.32,0-.33-.48-.33-.57V25.12H203a3,3,0,0,0,3-3V13.75A3,3,0,0,0,203,10.75Zm-50.64,3H161l-8.62,8.63ZM180,30.14V45.52H171.4V29.93a15.17,15.17,0,0,0-.14-2.28c-.46-3.13-4-3.3-4.77-3.3h0c-1.81,0-5,.78-5.41,3.71H161V45.52h-8.63V27.83l14.1-14.07h.08c7,0,12.33,4.32,13.27,10.67A49,49,0,0,1,180,30.14Zm23-8h-5.23V36.4A3.4,3.4,0,0,0,200.91,40v9.32c-6.9-.14-11.73-5.77-11.73-12.69V22.12h-4.66V13.75h4.66v-7h8.59v7H203Z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";
    watermark.zIndex = 1000;
    watermark.align = 'left';
    watermark.valign = 'bottom';
    watermark.height = 20;
    watermark.disabled = defaultShow ? false : true;
    return watermark;
}

function addCopyRightsFooter4DL(chart, colorCode) {
    var footer = new am4core.Container();
    var leftDiv = new am4core.Container();
    var rightDiv = new am4core.Container();
    var watermark = createWatermark(false, colorCode);
    var copyright = createCopyRights(false, colorCode);
    footer.width = am4core.percent(100);
    rightDiv.width = am4core.percent(100);
    leftDiv.children.push(watermark);
    rightDiv.children.push(copyright);
    footer.children.push(leftDiv);
    footer.children.push(rightDiv);
    chart.children.push(footer);
    chart.exporting.validateSprites.push(footer);
    chart.exporting.validateSprites.push(leftDiv);
    chart.exporting.validateSprites.push(rightDiv);
    chart.exporting.validateSprites.push(watermark);
    chart.exporting.validateSprites.push(copyright);
    chart.exporting.events.on("exportstarted", function (ev) {
        chart.cursor.lineY.disabled = true;
        chart.cursor.lineX.disabled = true;
        watermark.disabled = false;
        copyright.disabled = false;
    });
    chart.exporting.events.on("exportfinished", function (ev) {
        chart.cursor.lineY.disabled = false;
        chart.cursor.lineX.disabled = false;
        watermark.disabled = true;
        copyright.disabled = true;
    });
    return chart;
}

function changeLv1cid(){
    var val = Number($("#marketSelect").val());
    $('#lv2cidTd').hide();
    var arr ;
    switch(val){
        case 1 : arr = rakutenJsArr ; break ;
        case 2 : arr = yahooJsArr ; break ;
        case 3 : arr = amazonTJsArr ; break ;
        case 4 : arr = amazonNJsArr ; break ;
        case 5 : arr = amazonTJsArr ; break ;
        case 6 : arr = amazonNJsArr ; break ;
        default : return ;
    }
    $("#lv1cid").find("option").remove();
    $.each(arr,function(index,value){
        $("#lv1cid").append("<option value='"+value[0]+"'>"+value[1]+"</option>");
    });
    return;
}
function changeCate(val){
    if(!Number($("#lv"+(val-1)+"cid").val())){
        $('#lv2cidTd').hide();
        return;
    }
    $.ajax({
        url: '/admin/check/changecate',
        type: 'post',
        dataType: 'json',
        data: {level:val,marketSelect:Number($("#marketSelect").val()),cid: Number($("#lv"+(val-1)+"cid").val())},
        success: function (json) {
            var lv2cid = $("#lv2cid");
            $('option',lv2cid).remove();
            var count = 0;
            $.each(json,function(index,array){
                count++;
                var option = '<option value="' + array['cid'] + '">' + array['name'] + '</option>';
                lv2cid.append(option);
            });
            if(count>1){
                $('#lv2cidTd').show();
            } else {
                $('#lv2cidTd').hide();
            }
        },
        error:function() {
            alert("ERROR");
        }
    });          
}
var i = 0 , j = 0 ;
$(document).ready(function(){
    var colors = ['#058DC7','#7cb5ec','#434348','#90ed7d','#f7a35c','#8085e9','#f15c80','#e4d354','#8085e8','#8d4653','#91e8e1'];
    var salesSeries = [],numSeries = [],salesRoseSeries = [],numRoseSeries = [],salesYOYSeries = [],numYOYSeries = [],salesRoseTSeries = [],numRoseTSeries = [],salesYOYTSeries = [],numYOYTSeries = [];
    for(i=0; i<nameArr.length; i++) {
        var data1 = [],data2 = [],data3 = [],data4 = [],data5 = [],data6 = [],data7 = [],data8 = [],data9 = [],data10 = [];
        for(j=0;j<month.length ; j++){
            data1.push({y:Math.floor(sales[i][j])});
            data2.push({y:Math.floor(num[i][j])});
            data3.push({y:Math.floor(salesRose[i][j])});
            data4.push({y:Math.floor(numRose[i][j])});
            data5.push({y:Math.floor(salesYOY[i][j])});
            data6.push({y:Math.floor(numYOY[i][j])});
            data7.push({y:Math.floor(salesRoseT[i][j])});
            data8.push({y:Math.floor(numRoseT[i][j])});
            data9.push({y:Math.floor(salesYOYT[i][j])});
            data10.push({y:Math.floor(numYOYT[i][j])});
        }
        if(i<5){
            salesSeries.push({"name": nameArr[i], "data": data1});
            numSeries.push({"name": nameArr[i], "data": data2});
            salesRoseSeries.push({"name": nameArr[i], "data": data3, "tooltip": {valueSuffix: ' %'}});
            numRoseSeries.push({"name": nameArr[i], "data": data4, "tooltip": {valueSuffix: ' %'}});
            salesYOYSeries.push({"name": nameArr[i], "data": data5, "tooltip": {valueSuffix: ' %'}});
            numYOYSeries.push({"name": nameArr[i], "data": data6, "tooltip": {valueSuffix: ' %'}});
            salesRoseTSeries.push({"name": nameArr[i], "data": data7, "tooltip": {valueSuffix: ' %'}});
            numRoseTSeries.push({"name": nameArr[i], "data": data8, "tooltip": {valueSuffix: ' %'}});
            salesYOYTSeries.push({"name": nameArr[i], "data": data9, "tooltip": {valueSuffix: ' %'}});
            numYOYTSeries.push({"name": nameArr[i], "data": data10, "tooltip": {valueSuffix: ' %'}});
        } else {
            salesSeries.push({"name": nameArr[i], "data": data1 , "visible":false});
            numSeries.push({"name": nameArr[i], "data": data2 , "visible":false});
            salesRoseSeries.push({"name": nameArr[i], "data": data3 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            numRoseSeries.push({"name": nameArr[i], "data": data4 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            salesYOYSeries.push({"name": nameArr[i], "data": data5 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            numYOYSeries.push({"name": nameArr[i], "data": data6 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            salesRoseTSeries.push({"name": nameArr[i], "data": data7 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            numRoseTSeries.push({"name": nameArr[i], "data": data8 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            salesYOYTSeries.push({"name": nameArr[i], "data": data9 , "visible":false, "tooltip": {valueSuffix: ' %'}});
            numYOYTSeries.push({"name": nameArr[i], "data": data10 , "visible":false, "tooltip": {valueSuffix: ' %'}});
        }
    }
    $("#salesHighchart").highcharts({
        colors: colors,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '売上'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            min: 0,
            title: {
                // text: '元'
                enabled : false
            },
            labels: {
                formatter:function(){
                    if(this.value>=100000000){
                        return this.value/100000000 + " 億円";
                    // } else if(this.value>=1000000){
                        // return this.value/1000000 + " 億円";
                    } else if(this.value>=10000){
                        return this.value/10000 + " 萬円";
                    } else {
                        return this.value + " 円";
                    }
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: salesSeries,
    });
    // var series = [];
    // for(i=0; i<nameArr.length; i++) {
    //     var data = [];
    //     for(j=0;j<month.length ; j++){
    //         data.push({y:Math.floor(num[i][j])});
    //     }
    //     series.push({"name": nameArr[i], "data": data});
    // }
    $("#numHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '販売量'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            min: 0,
            title: {
                // text: '个'
                enabled : false,
            },
            labels: {
                formatter:function(){
                    if(this.value>=1000000000){
                        return this.value/1000000000 + " 億個";
                    } else if(this.value>=1000000){
                        return this.value/1000000 + " 百万個";
                    } else if(this.value>=1000){
                        return this.value/1000 + " 千個";
                    } else {
                        return this.value + " 個";
                    }
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: numSeries,
    });
    // var series = [];
    // for(i=0; i<nameArr.length; i++) {
    //     var data = [];
    //     for(j=0;j<month.length ; j++){
    //         data.push({y:Math.floor(salesRose[i][j])});
    //     }
    //     series.push({"name": nameArr[i], "data": data});
    // }
    $("#salesRoseHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '売上前月比増長率'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            // min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: salesRoseSeries,
    });
    // var series = [];
    // for(i=0; i<nameArr.length; i++) {
    //     var data = [];
    //     for(j=0;j<month.length ; j++){
    //         data.push({y:Math.floor(numRose[i][j])});
    //     }
    //     series.push({"name": nameArr[i], "data": data});
    // }
    $("#numRoseHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '販売量前月比増長率'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            // min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: numRoseSeries,
    });
    // var series = [];
    // for(i=0; i<nameArr.length; i++) {
    //     var data = [];
    //     for(j=0;j<month.length ; j++){
    //         data.push({y:Math.floor(numYOY[i][j])});
    //     }
    //     series.push({"name": nameArr[i], "data": data});
    // }
    $("#numYOYHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '販売量前年比増長率'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            // min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: numYOYSeries,
    });
    // var series = [];
    // for(i=0; i<nameArr.length; i++) {
    //     var data = [];
    //     for(j=0;j<month.length ; j++){
    //         data.push({y:Math.floor(salesYOY[i][j])});
    //     }
    //     series.push({"name": nameArr[i], "data": data});
    // }
    $("#salesYOYHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '売上前年比増長率'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            // min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: salesYOYSeries,
    });
    $("#salesRoseTHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '売上前月比'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: salesRoseTSeries,
    });
    $("#numRoseTHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '販売量前月比'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: numRoseTSeries,
    });
    $("#numYOYTHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '販売量前年比'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: numYOYTSeries,
    });
    $("#salesYOYTHighchart").highcharts({
        colors: colors ,
        chart: {
            defaultSeriesType: 'spline',
        },
        title: {
            text: '売上前年比'
        },
        xAxis: {
            type: 'Difference',
            categories: month,
        },
        yAxis: [{
            min: 0,
            title: {
                text: '比例(%)'
            },
            labels: {
                formatter:function(){
                    return this.value + "%";
              }
            }
        }],
        tooltip: {
            shared: true
        },
        credits: {
            enabled: false,
        },
        series: salesYOYTSeries,
    });
}); 
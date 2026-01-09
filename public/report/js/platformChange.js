$(function(){
	if($("#SingleDbForm_platformName_0").prop('checked')==true){
		$("#rakuten").css({'display':''});
	}else{
		$("#rakuten").css({'display':'none'});
	}
	if($("#SingleDbForm_platformName_1").prop('checked')==true){
		$("#yahoo").css({'display':''});
	}else{
		$("#yahoo").css({'display':'none'});
	}
	if($("#SingleDbForm_platformName_2").prop('checked')==true){
		$("#amazon").css({'display':''});
	}else{
		$("#amazon").css({'display':'none'});
	}
	$(document).on('change', '#SingleDbForm_platformName_0', function (){
		var check=$(this).prop('checked');
		if(check==true){
			$("#rakuten").css({'display':''});
		}else{
			$("#rakuten").css({'display':'none'});
		}
	});
	$(document).on('change', '#SingleDbForm_platformName_1', function (){
		var check=$(this).prop('checked');
		if(check==true){
			$("#yahoo").css({'display':''});
		}else{
			$("#yahoo").css({'display':'none'});
		}
	});
	$(document).on('change', '#SingleDbForm_platformName_2', function (){
		var check=$(this).prop('checked');
		if(check==true){
			$("#amazon").css({'display':''});
		}else{
			$("#amazon").css({'display':'none'});
		}
	});
});
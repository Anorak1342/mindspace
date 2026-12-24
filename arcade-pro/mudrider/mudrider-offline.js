(function(){
  if(!location.hash||location.hash.length<2)history.replaceState(null,"","#/game");

  var cfg=window.__MR||(window.__MR={bikes:["hardtail"],dream:false});
  window.__mrBikeModel=function(path){
    if(typeof path!=="string"||path.indexOf("/models/bike_")!==0)return path;
    var files=window.__mrBikeFiles||{};
    var ok=(cfg.bikes||[]).some(function(k){return files[k]===path;});
    return ok?path:(files.hardtail||"/models/bike_hardtail.glb");
  };

  var here=location.origin;
  var isLocal=function(u){
    try{var url=new URL(u,location.href);return url.origin===here||url.protocol==="data:"||url.protocol==="blob:";}catch(e){return true;}
  };
  var realFetch=window.fetch.bind(window);
  window.fetch=function(input,init){
    var u=typeof input==="string"?input:(input&&input.url)||String(input);
    if(!isLocal(u))return Promise.reject(new TypeError("Blocked outside request: "+u));
    return realFetch(input,init);
  };
  var RealWS=window.WebSocket;
  window.WebSocket=function(u){if(!isLocal(String(u).replace(/^ws/,"http")))throw new Error("Blocked outside socket");return new RealWS(u);};
  var xo=XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open=function(m,u){if(!isLocal(u))throw new Error("Blocked outside request");return xo.apply(this,arguments);};

  var off={message:"Accounts are switched off in this copy of MudRider.",code:"offline"};
  var res=function(single){return{data:single?null:[],error:null,count:0,status:200,statusText:"OK"};};
  var query=function(){
    var single=false;
    var p=new Proxy(function(){},{
      get:function(t,k){
        if(typeof k==="symbol")return undefined;
        if(k==="then")return function(a,b){return Promise.resolve(res(single)).then(a,b);};
        if(k==="catch")return function(b){return Promise.resolve(res(single)).catch(b);};
        if(k==="finally")return function(f){return Promise.resolve(res(single)).finally(f);};
        if(k==="single"||k==="maybeSingle")return function(){single=true;return p;};
        return function(){return p;};
      },
      apply:function(){return p;}
    });
    return p;
  };
  var channel=function(){
    var c={on:function(){return c;},subscribe:function(cb){if(typeof cb==="function")setTimeout(function(){cb("CLOSED");});return c;},unsubscribe:function(){return Promise.resolve("ok");},send:function(){return Promise.resolve("ok");},track:function(){return Promise.resolve("ok");},untrack:function(){return Promise.resolve("ok");},presenceState:function(){return{};}};
    return c;
  };
  var listeners=[];
  var auth={
    getSession:function(){return Promise.resolve({data:{session:null},error:null});},
    getUser:function(){return Promise.resolve({data:{user:null},error:null});},
    onAuthStateChange:function(cb){listeners.push(cb);setTimeout(function(){try{cb("INITIAL_SESSION",null);}catch(e){}});return{data:{subscription:{unsubscribe:function(){}}}};},
    signOut:function(){return Promise.resolve({error:null});},
    refreshSession:function(){return Promise.resolve({data:{session:null,user:null},error:null});},
    startAutoRefresh:function(){return Promise.resolve();},
    stopAutoRefresh:function(){return Promise.resolve();}
  };
  var authProxy=new Proxy(auth,{get:function(t,k){if(k in t)return t[k];if(typeof k==="symbol")return undefined;return function(){return Promise.resolve({data:{user:null,session:null},error:off});};}});
  var bucket={
    upload:function(){return Promise.resolve({data:null,error:off});},
    download:function(){return Promise.resolve({data:null,error:off});},
    remove:function(){return Promise.resolve({data:null,error:off});},
    list:function(){return Promise.resolve({data:[],error:null});},
    getPublicUrl:function(){return{data:{publicUrl:""}};},
    createSignedUrl:function(){return Promise.resolve({data:null,error:off});}
  };
  var client={
    auth:authProxy,
    from:function(){return query();},
    schema:function(){return client;},
    rpc:function(){return query();},
    channel:channel,
    removeChannel:function(){return Promise.resolve("ok");},
    removeAllChannels:function(){return Promise.resolve([]);},
    getChannels:function(){return[];},
    functions:{invoke:function(){return Promise.resolve({data:null,error:off});},setAuth:function(){}},
    storage:{from:function(){return bucket;}},
    realtime:{endPoint:"",setAuth:function(){},connect:function(){},disconnect:function(){}}
  };
  window.__mrSupabase=function(){return client;};
})();

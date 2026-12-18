using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Text;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Diagnostics;
using System.Net;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
using P=System.IO.Path;

public class Game {
 public string id,name,platform,app,folder,version,cover,hero,poster;
 public double gb;
 
 public string logo,badge,description,official;
 public bool manual;
 internal string target,args,manifest;
}
public partial class FIT:Form {
 static string home=P.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"OrbitGames");
 static string pf=Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
 static string epic=P.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),"Epic Games");
 static string data=Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData);
 static string steam=P.Combine(pf,"Steam");
 public static List<Game> games=new List<Game>();
 static string config=P.Combine(home,"games.json");
 static List<string> extra=new List<string>();
 static JavaScriptSerializer Json(){return new JavaScriptSerializer{MaxJsonLength=50000000};}
 static string Key(string s){using(var h=System.Security.Cryptography.SHA256.Create())return BitConverter.ToString(h.ComputeHash(Encoding.UTF8.GetBytes(s.ToLowerInvariant()))).Replace("-","").Substring(0,20);}
 static string Field(string s,string k){return Regex.Match(s,"\""+k+"\"\\s*\"([^\"]*)\"",RegexOptions.IgnoreCase).Groups[1].Value.Replace(@"\\",@"\");}
 static bool Valid(string s){return s!=null && Regex.IsMatch(s,@"^[1-9]\d{0,9}$");}
 static string ImageData(string file){
  try{if(File.Exists(file) && new FileInfo(file).Length<6000000)return "data:image/jpeg;base64,"+Convert.ToBase64String(File.ReadAllBytes(file));}catch{}return null;
 }
 static Dictionary<string,string> artwork=new Dictionary<string,string>();
 static string ArtFile(string path){
  try{if(File.Exists(path)&&new FileInfo(path).Length<10000000){
   string name=Key(path)+P.GetExtension(path);artwork[name]=path;return "https://art.fit.invalid/art/"+name;
  }}catch{}return null;
 }
 static string Art(string id,string type){
  string dir=P.Combine(steam,"appcache","librarycache");
  return ArtFile(P.Combine(dir,id,type+".jpg"))??ArtFile(P.Combine(dir,id+"_"+type+".jpg"))??Dirs(P.Combine(dir,id)).Select(d=>ArtFile(P.Combine(d,(type=="header"?"library_header":type)+".jpg"))).FirstOrDefault(i=>i!=null);
 }
 static void Add(Game g){
  if(games.Any(x=>x.id==g.id))return;
  if(g.id=="epicFortnite"){var bmp=ArtFile(P.Combine(g.folder,@"FortniteGame\Content\Splash\Splash.bmp"));if(bmp!=null)g.cover=bmp.Replace("image/jpeg","image/bmp");}
  if(Valid(g.app)){g.cover=Art(g.app,"header");g.hero=Art(g.app,"library_hero");
   string dir=P.Combine(steam,"appcache","librarycache",g.app);
   var logo=ArtFile(P.Combine(dir,"logo.png"))??Dirs(dir).Select(x=>ArtFile(P.Combine(x,"logo.png"))).FirstOrDefault(x=>x!=null);
   if(logo!=null)g.logo=logo.Replace("image/jpeg","image/png");g.poster=Art(g.app,"library_capsule")??Art(g.app,"library_600x900");}
  games.Add(g);
 }
 static string[] Files(string d,string p){try{return Directory.GetFiles(d,p);}catch{return new string[0];}}
 static string[] Dirs(string d){try{return Directory.GetDirectories(d);}catch{return new string[0];}}
 static string Norm(string s){return Regex.Replace(s.ToLowerInvariant(),"[^a-z0-9]","");}
 static Dictionary<string,string> ids=new Dictionary<string,string>{
 {"blasphemous2","2114740"},{"cuphead","268910"},{"hades","1145360"},{"hadesii","1145350"},{"hollowknight","367520"},{"hollowknightsilksong","1030300"},{"lifebelow","2932150"},{"overcooked2","728880"},{"riskofrain2","632360"},{"sekiroshadowsdietwice","814380"},{"whatremainsofedithfinch","501300"},{"rocketleague","252950"}};
 static Dictionary<string,string> apps=new Dictionary<string,string>();
 static Dictionary<string,string> WindowsApps(){
  var apps=new Dictionary<string,string>();
  try{
   dynamic shell=Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
   dynamic items=shell.NameSpace("shell:AppsFolder").Items();
   foreach(dynamic item in items)try{
    string app=item.Path;
    if(app!=null&&Regex.IsMatch(app,@"^[A-Za-z0-9._-]+![A-Za-z0-9._-]+$"))apps[app]=item.Name;
   }catch{}
  }catch{}
  return apps;
 }
 static void Store(string app,bool manual){
  if(!Regex.IsMatch(app,@"^[A-Za-z0-9._-]+![A-Za-z0-9._-]+$"))return;
  if(!apps.ContainsKey(app)&&manual&&File.Exists(P.Combine(home,Key(app)+".store")))apps[app]=File.ReadAllText(P.Combine(home,Key(app)+".store"));
  if(!apps.ContainsKey(app))return;
  string name=apps[app],dir="",desc="",link="";
  if(app.StartsWith("Microsoft.MinecraftUWP_")){dir="Minecraft for Windows";desc="Édition Bedrock de Minecraft pour Windows.";}
  if(app.StartsWith("Microsoft.MinecraftJavaEdition_")){dir="Minecraft- Java Edition";desc="Entrée Java Edition du menu Démarrer. Si Windows ouvre le lanceur, choisis Java Edition puis Jouer.";}
  if(app.StartsWith("Microsoft.4297127D64EC6_")){dir="Minecraft Launcher";desc="Lanceur officiel de Minecraft. Choisis ton édition et ton profil avant de jouer.";}
  string folder=dir==""?"":Locate(P.Combine("XboxGames",dir,"Content"));
  string badge=null;
  if(dir!=""){
   link="https://www.minecraft.net/fr-fr/articles";
   foreach(var img in new[]{"LargeLogo.png","SmallLogo.altform-unplated_targetsize-256.png","GraphicsLogo.png","Logo.png"}){
    badge=ImageData(P.Combine(folder,img));if(badge!=null){badge=badge.Replace("image/jpeg","image/png");break;}
   }
  }
  Add(new Game{id=Key("store:"+app),name=name,folder=Directory.Exists(folder)?folder:"Menu Démarrer de Windows",platform="Xbox / Store",target=P.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"),args=@"shell:AppsFolder\"+app,manual=manual,badge=badge,description=desc,official=link});
 }
 static void Riot(string product,string name,string path,string desc,string url){
  string client=RiotClient();path=RiotGame(product,path);
  if(!File.Exists(client)||!File.Exists(path))return;
  string badge=ImageData(P.Combine(data,"Riot Games","Metadata",product+".live",product+".live.ico"));
  Add(new Game{id="riot"+product,name=name,platform="Riot Games",folder=P.GetDirectoryName(path),target=client,args="--launch-product="+product+" --launch-patchline=live",badge=badge==null?null:badge.Replace("image/jpeg","image/x-icon"),description=desc,official=url});
 }
 static void Local(string file,string name,bool manual=false){
  if(manual&&File.Exists(file)&&file.EndsWith(".lnk",StringComparison.OrdinalIgnoreCase)&&!file.StartsWith(@"\\")){
   if(games.Any(x=>x.platform=="Riot Games"&&Norm(x.name)==Norm(name)))return;
   Add(new Game{id=Key(file),name=name,folder=P.GetDirectoryName(file),target=file,platform="Local",manual=true});return;
  }
  if(!File.Exists(file)||!file.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)||file.StartsWith(@"\\"))return;
  string app;ids.TryGetValue(Norm(name),out app);
  string v="";try{v=FileVersionInfo.GetVersionInfo(file).ProductVersion;}catch{}
  Add(new Game{id=Key(file),name=name,manual=manual,folder=P.GetDirectoryName(file),version=v,target=file,platform="Local",app=app});
 }
 static void Epic(string folder,string app,string name,string ver){
  if(!Directory.Exists(folder)||!Regex.IsMatch(app,@"^[\w.-]+$"))return;
  if(app=="Sugar")name="Rocket League";
  Add(new Game{id="epic"+app,name=name,platform="Epic Games",app=app=="Sugar"?"252950":null,folder=folder,version=ver,target="com.epicgames.launcher://apps/"+app+"?action=launch&silent=true"});
 }
 public static void Scan(){
  games.Clear();artwork.Clear();
  try{steam=(string)Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam","SteamPath",steam)??steam;steam=steam.Replace('/','\\');}catch{}
  var libs=new HashSet<string>(StringComparer.OrdinalIgnoreCase){steam};
  foreach(string root in Disks())foreach(var path in new[]{"Steam","SteamLibrary","Games\\Steam","Program Files (x86)\\Steam"}){
   var dir=P.Combine(root,path);if(Directory.Exists(P.Combine(dir,"steamapps")))libs.Add(dir);
  }
  string vdf=P.Combine(steam,"steamapps","libraryfolders.vdf");
  try{if(File.Exists(vdf))foreach(string line in File.ReadLines(vdf)){var path=Field(line,"path");if(path!="")libs.Add(path);}}catch{}
  foreach(var lib in libs)foreach(var f in Files(P.Combine(lib,"steamapps"),"appmanifest_*.acf"))try{
   var s=File.ReadAllText(f);var id=Field(s,"appid");int flags;int.TryParse(Field(s,"StateFlags"),out flags);
   if(!Valid(id)||new[]{"228980","431960","231350"}.Contains(id)||(flags&4)==0)continue;
   string folder=P.Combine(lib,"steamapps","common",Field(s,"installdir"));
   if(!Directory.Exists(folder))continue;
   double bytes;double.TryParse(Field(s,"SizeOnDisk"),out bytes);
   Add(new Game{manifest=f,id="steam"+id,name=Field(s,"name"),platform="Steam",app=id,folder=folder,version=Field(s,"buildid"),gb=Math.Round(bytes/1073741824,1),target="steam://rungameid/"+id});
  }catch{}
  foreach(var f in Files(P.Combine(data,@"Epic\EpicGamesLauncher\Data\Manifests"),"*.item"))try{
   var s=Json().Deserialize<Dictionary<string,object>>(File.ReadAllText(f));
   if(s.ContainsKey("bIsIncompleteInstall")&&(bool)s["bIsIncompleteInstall"])continue;
   if(!s.ContainsKey("LaunchExecutable")||String.IsNullOrEmpty((string)s["LaunchExecutable"]))continue;
   Epic((string)s["InstallLocation"],(string)s["AppName"],(string)s["DisplayName"],s.ContainsKey("AppVersionString")?(string)s["AppVersionString"]:"");
  }catch{}
  if(File.Exists(P.Combine(epic,@"Fortnite\FortniteGame\Binaries\Win64\FortniteLauncher.exe")))Epic(P.Combine(epic,"Fortnite"),"Fortnite","Fortnite","");
  if(File.Exists(P.Combine(epic,@"rocketleague\Binaries\Win64\RocketLeague.exe")))Epic(P.Combine(epic,"rocketleague"),"Sugar","Rocket League","");
  ExtraEpic();GOG();
  foreach(string root in GameDirs())foreach(var dir in Dirs(root)){
   string name=P.GetFileName(dir);
   if(name=="Hades II"){var path=P.Combine(dir,@"Ship\Hades2.exe");Local(File.Exists(path)?path:P.Combine(dir,@"Release\Hades2.exe"),name);continue;}
   var primary=BestExe(dir,name);if(primary!=null){Local(primary,name);continue;}
   foreach(var file in Files(dir,"*.exe").Concat(Files(P.Combine(dir,"x64"),"*.exe"))){
    string n=Norm(P.GetFileNameWithoutExtension(file));
    if(n==Norm(name)||(n=="sekiro"&&Norm(name)=="sekiroshadowsdietwice")||(n=="startwroef"&&Norm(name)=="whatremainsofedithfinch")){Local(file,name);break;}
   }
  }
  Riot("valorant","VALORANT",Locate(@"Riot Games\VALORANT\live\VALORANT.exe"),"Jeu de tir tactique en équipe à cinq contre cinq. Démarrage avec Riot Client.","https://playvalorant.com/fr-fr/news/game-updates/");
  Riot("league_of_legends","League of Legends",Locate(@"Riot Games\League of Legends\LeagueClient.exe"),"Choisis ton champion et combats dans la Faille de l’invocateur. Démarrage avec Riot Client.","https://www.leagueoflegends.com/fr-fr/news/tags/patch-notes/");
  Riot("teamfighttactics","Teamfight Tactics",Locate(@"Riot Games\Teamfight Tactics\Live\TFTClient.exe"),"Compose ton équipe et affronte sept adversaires dans ce jeu de stratégie. Démarrage avec Riot Client.","https://teamfighttactics.leagueoflegends.com/fr-fr/news/");
  if(Directory.Exists(Locate(@"XboxGames\Minecraft for Windows\Content")))apps["Microsoft.MinecraftUWP_8wekyb3d8bbwe!Game"]="Minecraft for Windows";
  if(Directory.Exists(Locate(@"XboxGames\Minecraft- Java Edition\Content")))apps["Microsoft.MinecraftJavaEdition_8wekyb3d8bbwe!Game"]="Minecraft: Java Edition";
  if(Directory.Exists(Locate(@"XboxGames\Minecraft Launcher\Content")))apps["Microsoft.4297127D64EC6_8wekyb3d8bbwe!Minecraft"]="Minecraft Launcher";
  foreach(string app in new[]{"Microsoft.MinecraftUWP_8wekyb3d8bbwe!Game","Microsoft.MinecraftJavaEdition_8wekyb3d8bbwe!Game","Microsoft.4297127D64EC6_8wekyb3d8bbwe!Minecraft"})Store(app,false);
  if(File.Exists(config))try{extra=Json().Deserialize<List<string>>(File.ReadAllText(config))??new List<string>();}catch{}
  foreach(var path in extra)if(path.StartsWith("store:"))Store(path.Substring(6),true);else Local(path,P.GetFileNameWithoutExtension(path),true);
 }
 WebView2 web=new WebView2();
 void Send(object o){if(!IsDisposed&&web.CoreWebView2!=null)web.CoreWebView2.PostWebMessageAsJson(Json().Serialize(o));}
 static object Status(Game g){
  int flags=0;long size=0,done=0;bool known=false;string build="";
  try{
   string s=File.ReadAllText(g.manifest);
   known=Field(s,"appid")==g.app&&int.TryParse(Field(s,"StateFlags"),out flags)&&(flags&4)!=0;
   long.TryParse(Field(s,"BytesToDownload"),out size);
   long.TryParse(Field(s,"BytesDownloaded"),out done);
   build=Field(s,"buildid");
  }catch{}
  return new{id=g.id,known,pending=known&&(flags&2)!=0,size,done,build};
 }
 void UpdateCenter(Game g){
  string target=null,args="";
  switch(g.platform){
   case "Steam":target="steam://open/downloads";break;
   case "Epic Games":target=g.target.Split('?')[0]+"?action=updatecheck";break;
   case "Riot Games":target=g.target;break;
   case "Xbox / Store":
    if(g.args.Contains("Microsoft.MinecraftJavaEdition_")){
     var launcher=games.Find(x=>x.platform=="Xbox / Store"&&x.args.Contains("Microsoft.4297127D64EC6_"));
     if(launcher==null)throw new Exception("Le lanceur Minecraft est introuvable.");
     target=launcher.target;args=launcher.args;
    }else target="ms-windows-store://downloadsandupdates";
    break;
  }
  if(target==null)return;
  Process.Start(new ProcessStartInfo(target,args){UseShellExecute=true});
  Send(new{notice=g.platform=="Epic Games"?"Vérification demandée à Epic. Consulte le client pour le résultat.":"Demande envoyée au client officiel."});
 }
 void Library(){Send(new{games,lang,full,startup=AtStartup(),epicReady=Registered("com.epicgames.launcher")});}
 static bool Registered(string scheme){try{using(var k=Registry.ClassesRoot.OpenSubKey(scheme+@"\shell\open\command"))return k!=null;}catch{return false;}}
 static string Url(string id,string part){
  if(part=="about")return "https://store.steampowered.com/api/appdetails?appids="+id+"&l="+SteamLang+"&cc="+Market;
  if(part=="reviews")return "https://api.steampowered.com/IUserReviewsService/GetAppReviews/v1/?input_json="+Uri.EscapeDataString("{\"appid\":"+id+",\"languages\":[\""+SteamLang+"\"],\"purchase_type\":1,\"num_per_page\":6}");
  if(part=="news")return "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid="+id+"&count=8&maxlength=650&format=json&feeds=steam_community_announcements,steam_updates";
  return null;
 }
 
 class SteamClient:WebClient{
  protected override WebRequest GetWebRequest(Uri url){var req=base.GetWebRequest(url);req.Timeout=15000;return req;}
 }
 public static async Task<string> Fetch(string id,string part){
  var url=Url(id,part);if(!Valid(id)||url==null)return null;
  byte[] bytes;using(var wc=new SteamClient()){wc.Headers["User-Agent"]="FIT/1.0";bytes=await wc.DownloadDataTaskAsync(url);}
  var raw=Encoding.UTF8.GetString(bytes);
  Json().DeserializeObject(raw);
  return raw;
 }
 async Task Info(string id,string part,bool force){
  if(!Valid(id)||Url(id,part)==null)return;
  string path=P.Combine(home,lang+Market+id+part+".json");
  bool cached=File.Exists(path);
  if(cached){
   Send(new{id,part,raw=File.ReadAllText(path),stamp=File.GetLastWriteTimeUtc(path).ToString("o")});
   if(offline||!force&&File.GetLastWriteTimeUtc(path)>DateTime.UtcNow.AddHours(-6))return;
  }
  try{
   if(offline)throw new IOException();string raw=await Fetch(id,part);
   Send(new{id,part,raw,stamp=DateTime.UtcNow.ToString("o")});
   File.WriteAllText(path,raw);
  }catch{Send(new{id,part,failed=true,cached});}
 }
 async void Receive(object sender,CoreWebView2WebMessageReceivedEventArgs e){
  try{
   var m=Json().Deserialize<Dictionary<string,string>>(e.WebMessageAsJson);
   string action=m["action"],id=m["id"];
   if(action=="drop"){Propose(e.AdditionalObjects.OfType<CoreWebView2File>().SelectMany(x=>Directory.Exists(x.Path)?Candidates(x.Path).ToArray():new[]{x.Path}).ToArray());return;}
   if(await Plus(action,id,m))return;
   if(action=="exit"){BeginInvoke(new Action(Close));return;}
   if(action=="min"){WindowState=FormWindowState.Minimized;return;}
   if(action=="screen"){SetScreen(!full);return;}
   if(action=="status"){Send(new{statuses=games.Where(x=>x.manifest!=null).Select(x=>Status(x)).ToArray()});return;}
   if(action=="hello"){Send(new{welcome=lang});return;}
   if(action=="language"){
    if(id!="en"&&id!="fr")return;
    lang=id;
    using(var key=Registry.CurrentUser.CreateSubKey(@"Software\FITLauncher"))key.SetValue("Language",id=="fr"?"1036":"1033");
    web.CoreWebView2.Reload();return;
   }
   if(action=="init"){Scan();Library();return;}
   if(action=="offline"){offline=id=="1";return;}
   if(action=="info"){await Info(id,m["part"],m["force"]=="1");return;}
   if(action=="choices"){var found=await Task.Run(()=>WindowsApps());foreach(var pair in found)apps[pair.Key]=pair.Value;Send(new{choices=apps.Where(x=>!games.Any(y=>y.id==Key("store:"+x.Key))).OrderBy(x=>x.Value).Select(x=>new{id=x.Key,name=x.Value}).ToArray()});return;}
   if(action=="store"&&apps.ContainsKey(id)){
    File.WriteAllText(P.Combine(home,Key(id)+".store"),apps[id]);if(!extra.Contains("store:"+id))extra.Add("store:"+id);
    File.WriteAllText(config,Json().Serialize(extra));Scan();Library();return;
   }
   if(action=="add"){
    using(var box=new OpenFileDialog{Title=Loc("Sélectionner les jeux à ajouter","Select games to add"),Filter=Loc("Jeux et raccourcis (*.exe, *.lnk)|*.exe;*.lnk","Games and shortcuts|*.exe;*.lnk"),DereferenceLinks=false,Multiselect=true}){
     if(box.ShowDialog(this)!=DialogResult.OK)return;
     Propose(box.FileNames);return;
    }
   }
   if(action=="scan"){Scan();Library();return;}
   var g=games.Find(x=>x.id==id);if(g==null)return;
   if(action=="forget"&&g.manual){
    extra.RemoveAll(x=>Key(x)==g.id);File.WriteAllText(config,Json().Serialize(extra));Scan();Library();return;
   }
   if(action=="official"&&!String.IsNullOrEmpty(g.official)){Process.Start(g.official);return;}
   if(action=="update"){UpdateCenter(g);return;}
   if(action=="play"){
    if(g.platform=="Epic Games"&&!Registered("com.epicgames.launcher"))throw new Exception("Installe ou répare Epic Games Launcher pour ouvrir ce jeu.");
    var p=new ProcessStartInfo(g.target){UseShellExecute=true,Arguments=g.args??""};
    if(g.platform=="Local"){
     if(!File.Exists(g.target))throw new Exception("Fichier introuvable. Actualise la bibliothèque.");
     if(MessageBox.Show(this,Loc("Ouvrir ce fichier ?","Open this file?")+"\n\n"+g.target+"\n\n"+Loc("Continue uniquement si tu connais sa provenance.","Only continue if you trust this file."),"FIT • "+g.name,MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes)return;
     if(!g.target.EndsWith(".lnk",StringComparison.OrdinalIgnoreCase))p.WorkingDirectory=g.folder;
    }
    if(g.platform=="Local"&&g.target.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)&&m.ContainsKey("options")&&m["options"].Length>0){
     if(m["options"].Length>512||m["options"].Contains("\n"))return;
     if(MessageBox.Show(this,Loc("Confirmer les paramètres de lancement ?\n","Confirm launch arguments?\n")+m["options"],"FIT",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
     p.Arguments=m["options"];
    }
    Process.Start(p);awaitedId=id;waitEnd=DateTime.Now.AddMinutes(3);Send(new{played=id});
   }
   if(action=="external"){
    string app=m["app"],section=m["part"];
    if(Valid(app))Process.Start(section=="news"?"https://store.steampowered.com/news/app/"+app:section=="reviews"?"https://steamcommunity.com/app/"+app+"/reviews/":"https://store.steampowered.com/app/"+app+"/");
    else if(g.name=="Fortnite")Process.Start(section=="news"?"https://www.fortnite.com/news?lang=fr":"https://store.epicgames.com/fr/p/fortnite");
   }
  }catch(Exception ex){Send(new{error=ex.Message});}
 }
 bool offline=false,full=true;
 void SetScreen(bool value){
  full=value;
  WindowState=FormWindowState.Normal;
  if(full){
   var monitor=Screen.FromControl(this);
   FormBorderStyle=FormBorderStyle.None;
   Bounds=monitor.Bounds;
  }else{
   FormBorderStyle=FormBorderStyle.Sizable;
   var area=Screen.FromControl(this).WorkingArea;
   Size=new System.Drawing.Size(Math.Min(1440,area.Width-60),Math.Min(930,area.Height-60));
   Location=new System.Drawing.Point(area.Left+(area.Width-Width)/2,area.Top+(area.Height-Height)/2);
  }
  Send(new{screen=full});
 }
 FIT(){
  Text="FIT";Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  BackColor=System.Drawing.Color.FromArgb(13,15,20);StartPosition=FormStartPosition.CenterScreen;
  Size=new System.Drawing.Size(1430,910);MinimumSize=new System.Drawing.Size(880,600);FormBorderStyle=FormBorderStyle.None;StartPosition=FormStartPosition.Manual;Bounds=Screen.PrimaryScreen.Bounds;
  web.Dock=DockStyle.Fill;web.DefaultBackgroundColor=BackColor;Controls.Add(web);
  Shown+=async delegate{
   try{
    Directory.CreateDirectory(home);
    var env=await CoreWebView2Environment.CreateAsync(null,P.Combine(home,"WebView"));
    await web.EnsureCoreWebView2Async(env);
    var core=web.CoreWebView2;
    core.AddWebResourceRequestedFilter("https://*.steamstatic.com/*",CoreWebView2WebResourceContext.All);
    core.WebResourceRequested+=(s,e)=>{if(offline&&new Uri(e.Request.Uri).Host.EndsWith(".steamstatic.com",StringComparison.OrdinalIgnoreCase))e.Response=env.CreateWebResourceResponse(null,403,"Offline","");};
    core.Settings.AreBrowserAcceleratorKeysEnabled=false;core.Settings.AreDefaultContextMenusEnabled=false;core.Settings.AreDevToolsEnabled=false;
    core.NewWindowRequested+=(s,e)=>e.Handled=true;
    core.NavigationStarting+=(s,e)=>{if(!e.Uri.StartsWith("https://orbit.local/"))e.Cancel=true;};
    core.AddWebResourceRequestedFilter("https://art.fit.invalid/art/*",CoreWebView2WebResourceContext.Image);
    core.WebResourceRequested+=(s,e)=>{
     var url=new Uri(e.Request.Uri);string file;
     if(url.Host!="art.fit.invalid"||!url.AbsolutePath.StartsWith("/art/"))return;
     if(artwork.TryGetValue(P.GetFileName(url.AbsolutePath),out file)&&File.Exists(file)){
      var ext=P.GetExtension(file);var mime=ext==".png"?"image/png":ext==".bmp"?"image/bmp":"image/jpeg";
      try{e.Response=env.CreateWebResourceResponse(new MemoryStream(File.ReadAllBytes(file)),200,"OK","Content-Type: "+mime+"\r\nCache-Control: private, max-age=3600");}catch{}
     }
    };
    core.WebMessageReceived+=Receive;
    var dir=P.Combine(home,"fit-pc-ui");Directory.CreateDirectory(dir);
    using(var r=new StreamReader(typeof(FIT).Assembly.GetManifestResourceStream("ui")))using(var j=new StreamReader(typeof(FIT).Assembly.GetManifestResourceStream("pcjs")))using(var i18n=new StreamReader(typeof(FIT).Assembly.GetManifestResourceStream("i18n")))using(var css=new StreamReader(typeof(FIT).Assembly.GetManifestResourceStream("pccss")))File.WriteAllText(P.Combine(dir,"index.html"),r.ReadToEnd().Replace("/*languages*/",i18n.ReadToEnd()).Replace("/*pcjs*/",j.ReadToEnd()).Replace("/*pccss*/",css.ReadToEnd()));
    core.SetVirtualHostNameToFolderMapping("orbit.local",dir,CoreWebView2HostResourceAccessKind.Deny);
    Desktop();core.Navigate("https://orbit.local/index.html");
   }catch(WebView2RuntimeNotFoundException){if(MessageBox.Show(Loc("Microsoft Edge WebView2 est requis. Ouvrir la page de téléchargement Microsoft ?","Microsoft Edge WebView2 is required. Open the Microsoft download page?"),"FIT",MessageBoxButtons.YesNo)==DialogResult.Yes)Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");Close();}
   catch(Exception ex){MessageBox.Show(ex.Message,"FIT");Close();}
  };
 }
 [STAThread] public static void Main(){
  ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
  Application.EnableVisualStyles();Application.Run(new FIT());
 }
}





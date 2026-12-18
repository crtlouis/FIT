using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Text;
using System.Text.RegularExpressions;
using System.Diagnostics;
using System.Net;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Management;
using System.Runtime.InteropServices;
using Microsoft.Win32;
using Microsoft.Web.WebView2.Core;
using System.IO.Pipes;
using P=System.IO.Path;

public partial class FIT {
 static string Grab(string text,string pattern){
  return WebUtility.HtmlDecode(Regex.Match(text,pattern,RegexOptions.Singleline).Groups[1].Value.Trim());
 }
 static async Task<object> Feed(string filter,bool refresh){
  string file=P.Combine(home,"feed-"+lang+Market+filter+".json");
  bool stale=false;
  try{
   if(refresh||!File.Exists(file)||File.GetLastWriteTimeUtc(file)<DateTime.UtcNow.AddHours(-6)){
    string url="https://store.steampowered.com/search/results/?query&start=0&count=75&filter="+filter+"&category1=998&supportedlang="+SteamLang+"&infinite=1&cc="+Market+"&l="+SteamLang;
    string html;
    using(var wc=new SteamClient()){
     wc.Encoding=Encoding.UTF8;wc.Headers["User-Agent"]="FIT/2.0";
     html=(string)Json().Deserialize<Dictionary<string,object>>(await wc.DownloadStringTaskAsync(url))["results_html"];
    }
    var list=new List<object>();
    foreach(string row in Regex.Split(html,"</a>")){
     string id=Grab(row,"data-ds-appid=\"(\\d+)\"");
     if(!Valid(id)||!row.Contains("platform_img win"))continue;
     string name=Grab(row,"class=\"title\">([^<]+)");
     string img=Grab(row,"<img src=\"([^\"]+)\"");
     if(name==""||!Regex.IsMatch(img,@"^https://[a-z0-9.-]+\.steamstatic\.com/"))continue;
     list.Add(new{id,name,img,tags=Grab(row,"data-ds-tagids=\"\\[([0-9, ]+)\\]\"").Split(','),release=Grab(row,"class=\"search_released[^\"]*\">([^<]*)"),price=Grab(row,"class=\"discount_final_price[^\"]*\">([^<]+)")});
    }
    if(list.Count==0)throw new Exception();
    File.WriteAllText(file,Json().Serialize(list));
   }
  }catch{stale=true;}
  try{return new{filter,stale,stamp=File.GetLastWriteTimeUtc(file).ToString("o"),items=Json().DeserializeObject(File.ReadAllText(file))};}catch{return new{filter,stale=true,items=new object[0]};}
 }
 bool fetching=false;
 async Task Catalog(bool refresh){
  if(fetching||offline)return;
  fetching=true;
  try{var feeds=await Task.WhenAll(new[]{"popularcomingsoon","topsellers","popularnew","globaltopsellers"}.Select(x=>Feed(x,refresh)));Send(new{feeds});}
  finally{fetching=false;}
 }
 static string mediaDir{get{return P.Combine(home,"FITmedia");}}
 void Media(string id,string type){
  if(!new[]{"wall","avatar","profile","cover","hero"}.Contains(type))return;
  if((type=="cover"||type=="hero")&&!games.Any(x=>x.id==id))return;
  using(var box=new OpenFileDialog{Filter=type=="wall"?"Images et vidéos|*.jpg;*.jpeg;*.png;*.webp;*.mp4;*.webm":"Images|*.jpg;*.jpeg;*.png;*.webp"}){
   if(box.ShowDialog(this)!=DialogResult.OK)return;
   string ext=P.GetExtension(box.FileName).ToLowerInvariant();
   if(!Regex.IsMatch(ext,@"^\.(jpg|jpeg|png|webp|mp4|webm)$"))return;
   if(new FileInfo(box.FileName).Length>350000000)throw new Exception("Choisis un fichier de moins de 350 Mo.");
   string key=Guid.NewGuid().ToString("N")+ext;
   File.Copy(box.FileName,P.Combine(mediaDir,key));Send(new{media=type,key,id});
  }
 }
 static List<string> Candidates(string folder){
  var files=new List<string>();
  foreach(string dir in new[]{folder}.Concat(Dirs(folder)).Take(200)){
   foreach(string sub in new[]{dir,P.Combine(dir,"x64"),P.Combine(dir,"bin"),P.Combine(dir,"Ship"),P.Combine(dir,"Release"),P.Combine(dir,@"Binaries\Win64")}){
    foreach(var f in Files(sub,"*.exe")){
     if(!Regex.IsMatch(P.GetFileName(f),"unins|crash|setup|redist|report|installer|updater|helper",RegexOptions.IgnoreCase))files.Add(f);
    }
   }
  }
  return files.Distinct(StringComparer.OrdinalIgnoreCase).Take(250).ToList();
 }
 List<string> proposed=new List<string>();
 void Propose(string[] paths){
  proposed=paths.Where(x=>!x.StartsWith(@"\\")&&File.Exists(x)&&Regex.IsMatch(x,@"\.(lnk|exe)$",RegexOptions.IgnoreCase)).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
  Send(new{proposed=proposed.Select(x=>new{path=x,duplicate=games.Any(g=>String.Equals(g.target,x,StringComparison.OrdinalIgnoreCase)||Norm(g.name)==Norm(P.GetFileNameWithoutExtension(x)))}).ToArray()});
 }
 void MyGames(){
  Directory.CreateDirectory(home);File.WriteAllText(config,Json().Serialize(extra));Scan();Library();
 }
 void Backup(string action,string payload){
  if(action=="export"){
   using(var b=new SaveFileDialog{FileName=(payload.StartsWith("{\"theme\":")?"FIT-Theme-":"FIT-")+DateTime.Now.ToString("yyyy-MM-dd")+".json",Filter="Sauvegarde FIT|*.json"}){
    if(b.ShowDialog(this)==DialogResult.OK){
     File.WriteAllText(b.FileName,Json().Serialize(new{format=2,payload,paths=payload.StartsWith("{\"theme\":")?new List<string>():extra}));
     Send(new{notice="Sauvegarde enregistrée."});
    }
   }
  }else{
   using(var b=new OpenFileDialog{Filter="Sauvegarde FIT|*.json"}){
    if(b.ShowDialog(this)!=DialogResult.OK)return;
    if(new FileInfo(b.FileName).Length>12000000)throw new Exception("Fichier trop volumineux.");
    var x=Json().Deserialize<BackupData>(File.ReadAllText(b.FileName));
    if(x.format!=2||x.payload==null||x.paths==null)throw new Exception("Format de sauvegarde incorrect.");
    if(MessageBox.Show(this,Loc("Remplacer les préférences et statistiques par celles de ce fichier de confiance et fusionner les chemins des jeux ? Les jeux installés ne seront pas modifiés.","Restore preferences and statistics from this trusted file and merge game paths? Installed games will not be modified."),"FIT",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
    if(!x.payload.Contains("\"prefs\"")||!x.payload.Contains("\"pc\""))throw new Exception("Choisis un export complet de FIT.");
    var paths=x.paths.Where(p=>p!=null&&p.Length<1024&&(Regex.IsMatch(p,@"^[A-Za-z]:\\.+\.(exe|lnk)$",RegexOptions.IgnoreCase)||Regex.IsMatch(p,@"^store:[\w.-]+![\w.-]+$")));
    extra=extra.Concat(paths).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    File.WriteAllText(config,Json().Serialize(extra));
    Send(new{restorePayload=x.payload});
   }
  }
 }
 public class BackupData{public int format{get;set;}public string payload{get;set;}public string[] paths{get;set;}}
 static bool Under(string path,string folder){
  return !String.IsNullOrEmpty(folder)&&folder.Length>3&&path.StartsWith(folder.TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase);
 }
 [DllImport("kernel32.dll")]static extern bool GetSystemTimes(out long idle,out long kernel,out long user);
 [DllImport("kernel32.dll")]static extern bool GlobalMemoryStatusEx([In,Out] long[] memory);
 long prevIdle,prevTime,longToAdd;
 static double Sensor(string scope,string query,string field,bool sum){
  double value=-1;
  try{using(var q=new ManagementObjectSearcher(scope,query))using(var result=q.Get()){
   foreach(ManagementObject row in result){var n=Convert.ToDouble(row[field]);value=sum?Math.Max(0,value)+n:Math.Max(n,value);}
  }}catch{}return Math.Round(value,1);
 }
 double gpuVal=-1,tempVal=-1;
 bool sensorsBusy=false;
 async void Sensors(){
  if(sensorsBusy)return;sensorsBusy=true;
  try{
   gpuVal=await Task.Run(()=>Sensor(@"root\cimv2","select UtilizationPercentage from Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine where Name like '%engtype_3D'","UtilizationPercentage",true));
   tempVal=await Task.Run(()=>Sensor(@"root\LibreHardwareMonitor","select Value from Sensor where SensorType='Temperature' and (Name='CPU Package' or Name='CPU Core' or Name='GPU Core')","Value",false));
  }finally{sensorsBusy=false;}
 }
 string fpsPath="";
 static double AverageFps(string file){
  if(String.IsNullOrEmpty(file))return -1;
  try{
   using(var fs=new FileStream(file,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete))
   using(var reader=new StreamReader(fs)){
    string h=reader.ReadLine();char sep=h.Contains(";")?';':',';
    var fields=h.Split(sep).Select(x=>x.Trim(' ','"')).ToArray();
    int idx=Array.FindIndex(fields,x=>x=="MsBetweenPresents"||x=="FrameTime");
    if(idx<0)return -1;
    if(fs.Length>262144){reader.DiscardBufferedData();fs.Seek(-262144,SeekOrigin.End);reader.ReadLine();}
    var samples=new List<double>();
    while(!reader.EndOfStream){
     var row=reader.ReadLine().Split(sep);double ms;
     if(row.Length==fields.Length&&double.TryParse(row[idx].Trim(' ','"').Replace(',','.'),System.Globalization.NumberStyles.Float,System.Globalization.CultureInfo.InvariantCulture,out ms)&&ms>0&&ms<10000)samples.Add(ms);
    }
    if(samples.Count>0)return Math.Round(1000/samples.Skip(Math.Max(0,samples.Count-120)).Average(),1);
   }
  }catch{}
  return -1;
 }
 object Metrics(){
  long i,k,u;GetSystemTimes(out i,out k,out u);
  double cpu=prevTime==0?-1:Math.Round(100.0*(1.0-(double)(i-prevIdle)/Math.Max(1,k+u-prevTime)));
  prevTime=k+u;prevIdle=i;
  long[] mem=new long[8];mem[0]=64;GlobalMemoryStatusEx(mem);
  double gpu=gpuVal,heat=tempVal;
  var drives=DriveInfo.GetDrives().Where(x=>x.DriveType==DriveType.Fixed&&x.IsReady).Select(x=>new{name=x.Name,free=x.AvailableFreeSpace,total=x.TotalSize}).ToArray();
  return new{cpu,fps=AverageFps(fpsPath),fpsFile=P.GetFileName(fpsPath),gpu=Math.Min(100,gpu),heat,ram=mem[1]-mem[2],total=mem[1],drives};
 }
 bool metering=false,watching=false,autoMin=false,trayMode=false;
 NotifyIcon tray;
 System.Windows.Forms.Timer pulse=new System.Windows.Forms.Timer();
 HashSet<string> previous=new HashSet<string>();
 string awaitedId=null;
 DateTime waitEnd;
 bool autoHidden=false;
 void Reveal(){Show();if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;if(full)Bounds=Screen.FromControl(this).Bounds;Activate();}
 void Desktop(){
  Directory.CreateDirectory(mediaDir);
  web.CoreWebView2.SetVirtualHostNameToFolderMapping("assets.fit.local",mediaDir,CoreWebView2HostResourceAccessKind.DenyCors);
  var menu=new ContextMenuStrip();
  menu.Items.Add(Loc("Ouvrir FIT","Open FIT"),null,(s,e)=>Reveal());menu.Items.Add(Loc("Quitter","Exit"),null,(s,e)=>Close());
  tray=new NotifyIcon{Icon=Icon,Text="FIT",ContextMenuStrip=menu};tray.DoubleClick+=(s,e)=>Reveal();
  Resize+=(s,e)=>{if(trayMode&&WindowState==FormWindowState.Minimized)Hide();};
  FormClosed+=(s,e)=>{pulse.Stop();tray.Dispose();if(pipe!=null)pipe.Dispose();};
  GetSystemTimes(out prevIdle,out prevTime,out longToAdd);prevTime+=longToAdd;
  pulse.Interval=9000;pulse.Tick+=async(s,e)=>await Watch();
  web.AllowExternalDrop=true;AllowDrop=true;
  DragEnter+=(s,e)=>{if(e.Data.GetDataPresent(DataFormats.FileDrop))e.Effect=DragDropEffects.Copy;};
  DragDrop+=(s,e)=>{var files=e.Data.GetData(DataFormats.FileDrop) as string[];if(files!=null)Propose(files.SelectMany(x=>Directory.Exists(x)?Candidates(x).ToArray():new[]{x}).ToArray());};
 }
 static string[] Running(Game[] snapshot){
  var running=new HashSet<string>();int session=Process.GetCurrentProcess().SessionId;
  foreach(var proc in Process.GetProcesses())using(proc)try{
   if(proc.Id==0||proc.SessionId!=session)continue;
   string n=proc.ProcessName.ToLowerInvariant();
   if(Regex.IsMatch(n,"crash|report|helper|bootstrap|anticheat|launcher|overlay|unins|redist|updater|riotclient|leagueclient"))continue;
   string path=proc.MainModule.FileName;
   foreach(var g in snapshot){
    if((g.platform=="Local"&&String.Equals(path,g.target,StringComparison.OrdinalIgnoreCase))||
       (g.platform!="Local"&&Under(path,g.folder)&&!n.Contains("placeholder"))||
       (g.id=="riotleague_of_legends"&&n=="league of legends")||
       (g.id=="riotvalorant"&&n.StartsWith("valorant-win64"))||
       (g.platform=="Xbox / Store"&&g.args.Contains("MinecraftJavaEdition_")&&n=="javaw"&&path.ToLowerInvariant().Contains("minecraft")))running.Add(g.id);
   }
  }catch{}
  return running.ToArray();
 }
 async Task Watch(){
  if(watching)return;watching=true;
  try{
   var snap=games.ToArray();var active=await Task.Run(()=>Running(snap));
   if(IsDisposed)return;
   Send(new{active});
   if(autoMin&&awaitedId!=null&&DateTime.Now<waitEnd&&active.Contains(awaitedId)){
    awaitedId=null;autoHidden=true;WindowState=FormWindowState.Minimized;
   }
   if(autoHidden&&active.Length==0){autoHidden=false;Reveal();}
   previous=new HashSet<string>(active);
  }catch{}finally{watching=false;}
 }
 NamedPipeClientStream pipe;
 static void Packet(Stream s,int op,string str){
  var b=Encoding.UTF8.GetBytes(str);var w=new BinaryWriter(s);w.Write(op);w.Write(b.Length);w.Write(b);w.Flush();
 }
 static string Reply(Stream s){
  var reader=new BinaryReader(s);if(reader.ReadInt32()!=1)throw new IOException();
  int len=reader.ReadInt32();if(len<1||len>1000000)throw new IOException();
  return Encoding.UTF8.GetString(reader.ReadBytes(len));
 }
 void Presence(string app,string game){
  if(pipe!=null){pipe.Dispose();pipe=null;}
  if(!Regex.IsMatch(app,@"^\d{15,21}$"))return;
  var p=new NamedPipeClientStream(".","discord-ipc-0",PipeDirection.InOut,PipeOptions.Asynchronous);
  try{
   p.Connect(900);
   using(var timer=new System.Threading.Timer(x=>{try{p.Dispose();}catch{}},null,4000,-1)){
    Packet(p,0,Json().Serialize(new{v=1,client_id=app}));
    if(!Reply(p).Contains("READY"))throw new IOException();
    Packet(p,1,Json().Serialize(new{cmd="SET_ACTIVITY",args=new{pid=Process.GetCurrentProcess().Id,activity=new{details=game,state="FIT sur PC"}},nonce=Guid.NewGuid().ToString()}));
    if(Reply(p).Contains("ERROR"))throw new IOException();
   }pipe=p;
  }catch{p.Dispose();throw new Exception("Discord indisponible. Vérifie le client et ton identifiant d’application.");}
 }
 static bool AtStartup(){
  try{return Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Run","FIT",null)!=null;}catch{return false;}
 }
 static string[] SteamConfigs(){return Dirs(P.Combine(steam,"userdata")).Select(x=>P.Combine(x,@"config\localconfig.vdf")).Where(File.Exists).OrderByDescending(x=>File.GetLastWriteTime(x)).ToArray();}
 static Dictionary<string,int> ReadTimes(string file){
  var result=new Dictionary<string,int>();
  var levels=new List<string>();string key="";
  foreach(string raw in File.ReadLines(file)){
   string line=raw.Trim();
   if(line=="{"){levels.Add(key);key="";continue;}
   if(line=="}"){if(levels.Count>0)levels.RemoveAt(levels.Count-1);continue;}
   if(line.Length<2||line[0]!='"')continue;
   int end=line.IndexOf('"',1);if(end<1)continue;
   key=line.Substring(1,end-1);
   int n=levels.Count;
   if(n<3||!key.Equals("Playtime",StringComparison.OrdinalIgnoreCase)||!levels[n-2].Equals("apps",StringComparison.OrdinalIgnoreCase)||!levels[n-3].Equals("Steam",StringComparison.OrdinalIgnoreCase)||!Valid(levels[n-1]))continue;
   int time;if(int.TryParse(line.Substring(end+1).Trim().Trim('"'),out time)&&time>0)result["steam"+levels[n-1]]=time;
  }
  return result;
 }
 string[] profiles;
 void History(int account){
  if(account<0||profiles==null)profiles=SteamConfigs();
  if(account<0){Send(new{accounts=profiles.Select(x=>File.GetLastWriteTime(x).ToString("dd/MM/yyyy HH:mm")+" · "+ReadTimes(x).Count+" titres").ToArray()});return;}
  if(account>=profiles.Length)return;
  string file=profiles[account];
  var history=ReadTimes(file);
  if(history.Count==0)throw new Exception("Ce profil ne contient aucune durée exploitable.");
  Send(new{history,profileKey=Key(file)});
 }

 void Screens(Game g){
  var list=new List<string>();
  if(g.platform=="Steam")foreach(string user in Dirs(P.Combine(steam,"userdata"))){
   string dir=P.Combine(user,@"760\remote",g.app,"screenshots");
   list.AddRange(Files(dir,"*.jpg"));
  }
  Send(new{shots=list.OrderByDescending(x=>File.GetLastWriteTime(x)).Take(10).Select(x=>new{img=ImageData(x),name=P.GetFileName(x)}).ToArray()});
 }
 async Task<bool> Plus(string action,string id,Dictionary<string,string> m){
  if(action=="catalog"){await Catalog(id=="refresh");return true;}
  if(offline&&(action=="shop"||action=="official"||action=="external"||action=="update"||action=="achievements"))throw new Exception("FIT est hors ligne.");
  if(action=="shop"){
   if(Valid(id))Process.Start("https://store.steampowered.com/app/"+id+"/?l="+SteamLang);
   else if(id=="upcoming")Process.Start("https://store.steampowered.com/explore/upcoming/?l="+SteamLang);
   else Process.Start("https://store.steampowered.com/search/?l="+SteamLang+"&term="+Uri.EscapeDataString(m["term"]));
   return true;
  }
  if(action=="watch"){pulse.Start();autoMin=m["auto"]=="1";trayMode=m["tray"]=="1";tray.Visible=trayMode;await Watch();return true;}
  if(action=="startup"){
   using(var key=Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run")){
    if(id=="1")key.SetValue("FIT","\""+Application.ExecutablePath+"\"");else key.DeleteValue("FIT",false);
   }Send(new{startup=AtStartup()});return true;
  }
  if(action=="presence"){var game=offline?null:games.Find(x=>x.id==id);await Task.Run(()=>Presence(game==null?"":m["app"],game==null?"":game.name));return true;}
  if(action=="fps"){
   if(id=="stop")fpsPath="";
   else using(var dialog=new OpenFileDialog{Title=Loc("Sélectionner un relevé PresentMon pour un seul jeu","Choose a single-game PresentMon log"),Filter="Capture CSV|*.csv"})if(dialog.ShowDialog(this)==DialogResult.OK)fpsPath=dialog.FileName;
   Send(new{fpsChanged=true});return true;
  }
  if(action=="metrics"){
   if(!metering){Sensors();metering=true;try{var metrics=await Task.Run(()=>Metrics());Send(new{metrics});}finally{metering=false;}}return true;
  }
  if(action=="migrate"){
   var keys=id.Split(',');
   var profilesFound=SteamConfigs().Select(file=>new{file,history=ReadTimes(file)}).Where(x=>keys.All(k=>x.history.ContainsKey(k))).ToArray();
   if(profilesFound.Length==1)Send(new{autoHistory=profilesFound[0].history,profileKey=Key(profilesFound[0].file)});
   return true;
  }
  if(action=="history"){History(int.Parse(id));return true;}
  if(action=="media"){Media(id,m["kind"]);return true;}
  if(action=="folderImport"){using(var box=new FolderBrowserDialog{Description=Loc("Choisis un dossier de jeux","Choose a games folder")})if(box.ShowDialog(this)==DialogResult.OK)Propose(Candidates(box.SelectedPath).ToArray());return true;}
  if(action=="approve"){
   var selected=id.Split(',').Where(x=>Regex.IsMatch(x,@"^\d{1,4}$")).Select(int.Parse).Where(x=>x<proposed.Count).Select(x=>proposed[x]);
   extra=extra.Concat(selected).Distinct(StringComparer.OrdinalIgnoreCase).ToList();proposed.Clear();MyGames();return true;
  }
  if(action=="export"||action=="import"){Backup(action,id);return true;}
  if(action=="broken"){Send(new{broken=extra.Where(x=>!x.StartsWith("store:")&&!File.Exists(x)).ToArray()});return true;}
  if(action=="repair"){
   if(extra.Contains(id)&&!File.Exists(id)&&!id.StartsWith("store:"))using(var box=new OpenFileDialog{Filter="Jeux|*.exe;*.lnk",DereferenceLinks=false}){
    if(box.ShowDialog(this)==DialogResult.OK){extra[extra.IndexOf(id)]=box.FileName;Send(new{oldKey=Key(id),newKey=Key(box.FileName)});MyGames();}
   }return true;
  }
  var g=games.Find(x=>x.id==id);if(g==null)return false;
  if(action=="folder"){if(Directory.Exists(g.folder))Process.Start("explorer.exe","\""+g.folder+"\"");else throw new Exception("Dossier inaccessible.");return true;}
  if(action=="shots"){Screens(g);return true;}
  if(action=="disk"){
   string folder=g.folder;
   double bytes=await Task.Run(()=>SizeOf(folder,0));
   Send(new{disk=id,bytes});return true;
  }
  if(action=="achievements"&&Valid(g.app)){Process.Start("https://steamcommunity.com/stats/"+g.app+"/achievements/");return true;}
  return false;
 }
 static double SizeOf(string dir,int depth){
  if(depth>12||!Directory.Exists(dir)||dir.Length<5)return 0;
  try{if((File.GetAttributes(dir)&FileAttributes.ReparsePoint)!=0)return 0;}catch{return 0;}
  double n=0;foreach(var f in Files(dir,"*"))try{n+=new FileInfo(f).Length;}catch{}
  foreach(var sub in Dirs(dir))n+=SizeOf(sub,depth+1);
  return n;
 }
}



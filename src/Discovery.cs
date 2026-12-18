using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using Microsoft.Win32;
using System.Text.RegularExpressions;
using P=System.IO.Path;
using System.Reflection;
[assembly:AssemblyTitle("FIT")]
[assembly:AssemblyVersion("2.2.0.0")]
[assembly:AssemblyFileVersion("2.2.0.0")]
public partial class FIT {
 static string Language(){
  try{
   string x=Convert.ToString(Registry.GetValue(@"HKEY_CURRENT_USER\Software\FITLauncher","Language",""));
   if(x=="1036")return "fr";
   if(x=="1033")return "en";
  }catch{}
  return System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName=="fr"?"fr":"en";
 }
 static string lang=Language();
 static string SteamLang{get{return lang=="fr"?"french":"english";}}
 static string Market{get{try{return System.Globalization.RegionInfo.CurrentRegion.TwoLetterISORegionName;}catch{return "US";}}}
 static string Loc(string fr,string en){return lang=="fr"?fr:en;}
 static IEnumerable<string> Disks(){
  foreach(var d in DriveInfo.GetDrives()){
   bool ready=false;
   try{ready=d.DriveType==DriveType.Fixed&&d.IsReady;}catch{}
   if(ready)yield return d.Name;
  }
 }
 static string Locate(string relative){
  return Disks().Select(root=>P.Combine(root,relative)).FirstOrDefault(path=>File.Exists(path)||Directory.Exists(path))??P.Combine(P.GetPathRoot(Environment.SystemDirectory),relative);
 }
 static IEnumerable<string> GameDirs(){
  var dirs=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
  foreach(var root in Disks())foreach(var sub in new[]{"Games","Jeux","GOG Games","EA Games","Ubisoft Games",@"Program Files\EA Games",@"Program Files (x86)\Ubisoft\Ubisoft Game Launcher\games",@"Program Files (x86)\GOG Galaxy\Games"})dirs.Add(P.Combine(root,sub));
  foreach(var root in new[]{pf,Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles)})foreach(var sub in new[]{"EA Games",@"Ubisoft\Ubisoft Game Launcher\games",@"GOG Galaxy\Games"})dirs.Add(P.Combine(root,sub));
  return dirs;
 }
 static void GOG(){
  foreach(var view in new[]{RegistryView.Registry32,RegistryView.Registry64})try{
   using(var parent=RegistryKey.OpenBaseKey(RegistryHive.LocalMachine,view))
   using(var key=parent.OpenSubKey(@"SOFTWARE\GOG.com\Games")){
    if(key==null)continue;
    foreach(var id in key.GetSubKeyNames())try{
     using(var item=key.OpenSubKey(id)){
      var exe=item.GetValue("exe") as string;var title=item.GetValue("gameName") as string;
      if(!String.IsNullOrEmpty(exe)&&!String.IsNullOrEmpty(title)&&P.IsPathRooted(exe))Local(exe,title);
     }
    }catch{}
   }
  }catch{}
 }
 static void ExtraEpic(){
  var path=P.Combine(data,@"Epic\UnrealEngineLauncher\LauncherInstalled.dat");
  if(!File.Exists(path))return;
  try{
   var doc=Json().Deserialize<Dictionary<string,Dictionary<string,object>[]>>(File.ReadAllText(path));
   foreach(var rec in doc["InstallationList"])try{
    var dir=(string)rec["InstallLocation"];var app=(string)rec["AppName"];
    if(!Directory.Exists(dir)||app.StartsWith("UE_")||!Directory.Exists(P.Combine(dir,".egstore")))continue;
    Epic(dir,app,P.GetFileName(dir.TrimEnd('\\')),Convert.ToString(rec["AppVersion"]));
   }catch{}
  }catch{}
 }
 static string BestExe(string folder,string title){
  string target=Norm(title);
  if(target.Length<2)return null;
  foreach(string rel in new[]{"","x64","bin","Release","Ship",@"bin\x64",@"Binaries\Win64",@"bin\Win64"}){
   foreach(var file in Files(P.Combine(folder,rel),"*.exe")){
    string n=Norm(P.GetFileNameWithoutExtension(file));
    if(n==target||n==target+"win64shipping"||n==target+"64")return file;
   }
  }
  return null;
 }
 static string RiotClient(){
  try{
   string file=P.Combine(data,@"Riot Games\RiotClientInstalls.json");
   if(File.Exists(file)){
    var doc=Json().Deserialize<Dictionary<string,object>>(File.ReadAllText(file));
    foreach(var k in new[]{"rc_live","rc_default"}){
     object value;if(doc.TryGetValue(k,out value)&&value is string&&File.Exists((string)value)&&String.Equals(P.GetFileName((string)value),"RiotClientServices.exe",StringComparison.OrdinalIgnoreCase))return (string)value;
    }
   }
  }catch{}
  return Locate(@"Riot Games\Riot Client\RiotClientServices.exe");
 }
 static string RiotGame(string product,string fallback){
  try{
   string dir=P.Combine(data,@"Riot Games\Metadata",product+".live");
   foreach(var f in Files(dir,"*.yaml"))foreach(string line in File.ReadLines(f)){
    if(!line.TrimStart().StartsWith("product_install_full_path:"))continue;
    var file=P.Combine(line.Substring(line.IndexOf(':')+1).Trim().Trim('"','\''),P.GetFileName(fallback));
    if(File.Exists(file))return file;
   }
  }catch{}
  return fallback;
 }
}

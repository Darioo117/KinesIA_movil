import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';

export async function pickAndSaveMedia(kind='image'){
  const allowed=await ImagePicker.requestMediaLibraryPermissionsAsync();
  if(!allowed.granted)throw new Error('Autoriza el acceso a tus archivos multimedia.');
  const picked=await ImagePicker.launchImageLibraryAsync({mediaTypes:kind==='video'?['videos']:['images'],allowsEditing:kind==='image',quality:0.7});
  if(picked.canceled||!picked.assets?.[0]?.uri)return null;
  const a=picked.assets[0];
  const ext=kind==='video'?'mp4':'jpg';
  const target=new File(Paths.document,`kinesia_${Date.now()}_${Math.random().toString(36).slice(2,7)}.${ext}`);
  await new File(a.uri).copy(target);
  return {uri:target.uri,nombre:a.fileName||`archivo.${ext}`,tipo:kind};
}

import {StrictMode,useEffect,useId,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {createRoot} from 'react-dom/client';
import {onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut} from 'firebase/auth';
import Pusher from 'pusher-js';
import {api,auth,demo,publish,uploadAvatar} from './services';
import {login,register,post,merge} from './feed';
import type {Post,Registration} from './feed';
import './style.css';

const fixture:Post = {_id:'ridge',authorUid:'Maya Chen',caption:'One more morning above the clouds.',mediaUrl:'/ridge.webp',createdAt:'2026-12-18T06:00:00Z'};

function App() {
  const [user,setUser] = useState<{uid:string;name:string}|null>(null);
  const [posts,setPosts] = useState<Post[]>(demo ? [fixture] : []);
  const [mode,setMode] = useState<'login'|'register'>('login');
  const [errors,setErrors] = useState<string[]>([]);
  const [status,setStatus] = useState('');
  const [file,setFile] = useState<File|null>(null);
  const [preview,setPreview] = useState('');
  const [progress,setProgress] = useState<number|null>(null);
  const [avatar,setAvatar] = useState('');
  const [avatarBusy,setAvatarBusy] = useState(false);
  useEffect(() => () => {if (avatar.startsWith('blob:')) URL.revokeObjectURL(avatar);},[avatar]);
  async function changeAvatar(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const selected = body.get('avatar');
    if (!(selected instanceof File) || !selected.size || avatarBusy) return;
    if (selected.size > 5*1024*1024) {setStatus('Avatar exceeds 5 MB.');return;}
    if (!['image/jpeg','image/png','image/webp'].includes(selected.type)) {setStatus('Choose a JPEG, PNG or WebP avatar.');return;}
    setAvatarBusy(true);
    try {setAvatar(await uploadAvatar(selected));setStatus('Avatar updated.');}
    catch (error) {setStatus(error instanceof Error ? error.message : 'Avatar upload failed');}
    finally {setAvatarBusy(false);}
  }
  const modal = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, value => setUser(value ? {uid:value.uid,name:value.displayName ?? value.email ?? value.uid} : null));
  },[]);
  useEffect(() => {
    if (demo) return;
    const abort = new AbortController();
    api('/posts',{signal:abort.signal}).then(data => {
      const initial = post.array().parse(data);
      setPosts(current => [...current,...initial.filter(item => !current.some(delta => delta._id === item._id))]);
    }).catch(error => {if (!abort.signal.aborted) setStatus(error.message);});
    const {VITE_PUSHER_KEY:key,VITE_PUSHER_CLUSTER:cluster} = import.meta.env;
    const pusher = key && cluster ? new Pusher(key,{cluster}) : null;
    const channel = pusher?.subscribe('feed');
    channel?.bind('post-updated',(data:unknown) => {
      const parsed = post.safeParse(data);
      if (parsed.success) setPosts(current => merge(current,parsed.data));
    });
    return () => {abort.abort();channel?.unbind_all();pusher?.disconnect();};
  },[]);
  function open(next:'login'|'register') {
    setMode(next);setErrors([]);modal.current?.showModal();
  }
  async function authenticate(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = (mode === 'login' ? login : register).safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) {
      setErrors(parsed.error.issues.map(issue => issue.path.join('.') + ': ' + issue.message));
      return;
    }
    const {email,password} = parsed.data;
    const name = (parsed.data as Partial<Registration>).name;
    try {
      if (!auth) setUser({uid:'demo',name:name ?? email});
      else if (mode === 'register') {
        const result = await createUserWithEmailAndPassword(auth,email,password);
        await updateProfile(result.user,{displayName:name});
        setUser({uid:result.user.uid,name:name ?? email});
      } else await signInWithEmailAndPassword(auth,email,password);
      event.currentTarget?.reset();
      modal.current?.close();
    } catch (error) {setErrors([error instanceof Error ? error.message : 'Authentication failed']);}
  }
  function choose(selected:File|undefined) {
    setFile(null);setPreview('');setStatus('');
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024) {setStatus('Image exceeds 5 MB.');return;}
    if (!['image/jpeg','image/png','image/webp'].includes(selected.type)) {setStatus('Choose a JPEG, PNG or WebP image.');return;}
    const reader = new FileReader();
    reader.onload = () => {setFile(selected);setPreview(String(reader.result));};
    reader.readAsDataURL(selected);
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !file || progress !== null) return;
    const form = event.currentTarget;
    const caption = String(new FormData(form).get('caption')).trim();
    setProgress(0);setStatus('');
    try {
      const delta = await publish(file,caption,user.uid,preview,setProgress);
      setPosts(current => merge(current,delta));
      form.reset();setFile(null);setPreview('');setStatus('Post published.');
    } catch (error) {setStatus(error instanceof Error ? error.message : 'Upload failed');}
    finally {setProgress(null);}
  }
  return <>
    <header><div className="bar"><strong>FIELDNOTES<span> / </span></strong><nav>{user ?
      <>{avatar && <img className="avatar" src={avatar} alt="Your avatar"/>}<span>{user.name}</span><button onClick={() => auth ? void signOut(auth) : setUser(null)}>Sign out</button></> :
      <><button onClick={() => open('login')}>Log in</button><button className="primary" onClick={() => open('register')}>Register</button></>}</nav></div></header>
    <main><aside><p className="eyebrow">THE COMMUNITY FEED</p><h1>Life in<br/> snapshots.</h1><p>Share the places, people and moments you want to remember.</p>{demo && <p className="badge">Local demo</p>}</aside>
      <section aria-label="Feed">
        {user && <form className="card composer" onSubmit={submit}><h2>Create post</h2><fieldset disabled={progress !== null}>
          <label>Caption<textarea name="caption" maxLength={500} placeholder="Tell the story behind the photo"/></label>
          <label>Photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => choose(e.target.files?.[0])}/></label>
          {preview && <img className="preview" src={preview} alt="Selected photo preview"/>}
          <button className="primary" disabled={!file}>Publish post</button></fieldset>
          {progress !== null && <label>Uploading <progress max={100} value={progress}/></label>}
        </form>}
                {user && <details className="card composer"><summary>Update avatar</summary>
          <form onSubmit={changeAvatar}><label>Avatar photo<input type="file" name="avatar" accept="image/jpeg,image/png,image/webp" required/></label>
            <button disabled={avatarBusy}>{avatarBusy ? 'Uploading avatar' : 'Upload avatar'}</button>
          </form>
        </details>}
        <p role="status">{status}</p>
        {posts.map(item => <article className="card" key={item._id}><div className="post-head"><strong>{item.authorUid === user?.uid ? user.name : item.authorUid}</strong><time dateTime={item.createdAt}>{item.createdAt.slice(0,10)}</time></div><img className="photo" src={item.mediaUrl} alt={item.caption || 'Community photo'}/><p className="caption">{item.caption}</p></article>)}
      </section></main>
    <dialog ref={modal} aria-labelledby={id+'-title'}>
      <form onSubmit={authenticate} noValidate><h2 id={id+'-title'}>{mode === 'login' ? 'Log in' : 'Register'}</h2>
        {mode === 'register' && <><label htmlFor={id+'-name'}>Display name</label><input id={id+'-name'} name="name" autoComplete="name"/></>}
        <label htmlFor={id+'-email'}>Email address</label><input id={id+'-email'} name="email" type="email" autoComplete="email"/>
        <label htmlFor={id+'-password'}>Password</label><input id={id+'-password'} name="password" type="password" autoComplete={mode === 'login' ? 'current-password':'new-password'}/>
        {errors.length > 0 && <ul role="alert">{errors.map(error => <li key={error}>{error}</li>)}</ul>}
        <nav><button type="button" onClick={() => modal.current?.close()}>Cancel</button><button className="primary">{mode === 'login' ? 'Log in' : 'Create account'}</button></nav>
      </form>
    </dialog>
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);

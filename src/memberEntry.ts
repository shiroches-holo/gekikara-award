// The dedicated URL is an invitation to the existing member-mode flow, not an access token.
export function memberEntryAction(search:string,unlocked:boolean):'none'|'prompt'|'activate' {
 if(new URLSearchParams(search).get('member')!=='1')return 'none';
 return unlocked?'activate':'prompt';
}

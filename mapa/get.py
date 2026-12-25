import os,sys,urllib.parse as u,pyarrow.dataset as ds,pyarrow.compute as pc,pyarrow.fs as fs,pyarrow.parquet as pq
px=u.urlparse(os.environ['HTTPS_PROXY'])
fs.initialize_s3(fs.S3LogLevel.Off) if 0 else None
kw=dict(anonymous=True,region='us-west-2',proxy_options=os.environ['HTTPS_PROXY'])
try: s=fs.S3FileSystem(tls_ca_file_path=os.path.expanduser('~/.ccr/ca-bundle.crt'),**kw)
except TypeError: s=fs.S3FileSystem(**kw)
B=(2.290,41.466,2.340,41.505)
for th,ty in [l.split('/') for l in sys.argv[1:]]:
    d=ds.dataset(f'overturemaps-us-west-2/release/2026-12-16.0/theme={th}/type={ty}/',filesystem=s,format='parquet')
    b=lambda k:pc.field('bbox',k)
    t=d.to_table(filter=(b('xmin')<B[2])&(b('xmax')>B[0])&(b('ymin')<B[3])&(b('ymax')>B[1]))
    pq.write_table(t,ty+'.parquet');print(ty,t.num_rows,flush=True)

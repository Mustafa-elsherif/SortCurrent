"""Execute the trusted repository notebook in process, including rich display output."""
import os
from pathlib import Path
from IPython.core.interactiveshell import InteractiveShell
from IPython.utils.capture import capture_output
import nbformat as nb

os.environ.setdefault('MPLBACKEND','Agg')
path=Path('notebooks/review-budget.ipynb')
doc=nb.read(path,as_version=4)
shell=InteractiveShell.instance()
count=0
for cell in doc.cells:
    if cell.cell_type!='code':
        continue
    count+=1
    with capture_output() as captured:
        result=shell.run_cell(cell.source,store_history=False)
    result.raise_error()
    cell.execution_count=count
    cell.outputs=[]
    if captured.stdout:
        cell.outputs.append(nb.v4.new_output('stream',name='stdout',text=captured.stdout))
        print(captured.stdout,end='')
    for rich in captured.outputs:
        cell.outputs.append(nb.v4.new_output('display_data',data=rich.data,metadata=rich.metadata))
assert any('image/png' in o.get('data',{}) for c in doc.cells for o in c.get('outputs',[]))
nb.validate(doc)
nb.write(doc,path)

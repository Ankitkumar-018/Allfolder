#!/bin/bash
# कट जाने पर अपने-आप दोबारा चलाता है (अधिकतम 6 बार)
cd "$(dirname "$0")" || exit 1
for try in 1 2 3 4 5 6; do
  ~/.jaishreeram-voice/bin/python voice-chalisa.py && exit 0
  echo "फिर से कोशिश $try" ; sleep 3
done
exit 1

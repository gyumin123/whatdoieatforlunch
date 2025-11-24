# What-do-I-eat-for-Lunch 프로젝트 (Windows 설정 가이드)

이 문서는 Windows 환경에서 본 프로젝트를 시작하기 위한 설정 방법을 안내합니다.

---

## 1. 필수 프로그램 설치: Git

프로젝트를 내려받고 버전을 관리하기 위해 **Git**이라는 프로그램이 필요합니다.

1.  **Git 다운로드**: [Git 공식 다운로드 사이트](https://git-scm.com/downloads)에 접속하여 **Windows** 버전을 다운로드합니다.
2.  **Git 설치**:
    * 다운로드한 설치 파일을 실행합니다.
    * 설치 과정이 다소 복잡해 보일 수 있지만, 대부분의 옵션은 기본값(Next 버튼)을 그대로 선택하고 진행해도 문제없습니다.
    * 이 과정을 통해 Git 명령어(CLI)와 **Git Bash**라는 터미널 프로그램이 함께 설치됩니다.

---

## 2. 프로젝트 내려받기 (Clone)

Git 설치가 완료되었다면, 이제 GitHub의 프로젝트를 내 컴퓨터로 복제(Clone)할 차례입니다.

1.  **Git Bash 실행**
    * Windows 시작 메뉴에서 `Git Bash`를 검색하여 실행합니다.
    * 검은색(또는 파란색)의 명령어 입력 창이 나타납니다.

2.  **작업 폴더로 이동**
    * 프로젝트를 저장하고 싶은 폴더(위치)로 이동합니다. `cd` (Change Directory) 명령어를 사용합니다.
    * (예시: 내 문서 폴더 아래에 `GitHub`라는 폴더를 만들고 그곳에 저장하는 경우)

    ```bash
    # 내 문서 폴더로 이동
    cd ~/Documents

    # 'GitHub' 폴더가 없다면 생성 (이미 있다면 오류 메시지가 나지만 괜찮습니다)
    mkdir GitHub

    # 'GitHub' 폴더로 이동
    cd GitHub
    ```

3.  **프로젝트 Clone**
    * 아래의 `git clone` 명령어를 복사하여 Git Bash 창에 **마우스 오른쪽 버튼 클릭 > Paste** (붙여넣기) 한 후 **Enter** 키를 누릅니다.

    ```bash
    git clone [https://github.com/What-do-I-eat-for-Lunch/whatdoieatforlunch.git](https://github.com/What-do-I-eat-for-Lunch/whatdoieatforlunch.git)
    ```

4.  **완료 확인**
    * `Cloning into 'whatdoieatforlunch'...`라는 메시지와 함께 다운로드가 진행됩니다.
    * 완료되면 현재 위치(예: `~/Documents/GitHub`)에 `whatdoieatforlunch`라는 이름의 새 폴더가 생성된 것을 파일 탐색기에서 확인할 수 있습니다.

---

## 3. (참고) 프로젝트 실행 및 작업 시작

프로젝트를 성공적으로 내려받았다면, 이제 해당 폴더로 이동하여 작업을 시작할 수 있습니다.

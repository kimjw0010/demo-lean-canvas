import { useState } from 'react';
import CanvasList from '../components/CanvasList';
import SearchBar from '../components/SearchBar';
import ViewToggle from '../components/ViewToggle';
import { createCanvas, deleteCanvas, getCanvases } from '../api/canvas';
import Loading from '../components/Loading';
import Error from '../components/Error';
import Button from '../components/Button';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CategoryFilter from '../components/CategoryFilter';

function Home() {
  const [filter, setFilter] = useState({
    searchText: undefined,
    category: undefined,
  });
  const handleFilter = (key, value) =>
    setFilter({
      ...filter,
      [key]: value,
    });

  const [isGridView, setIsGridView] = useState(true);

  const queryClient = useQueryClient();

  // 1. 데이터 조회
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['canvases', filter.searchText, filter.category],
    queryFn: () => {
      console.log('fetching data');
      return getCanvases({
        title_like: filter.searchText,
        category: filter.category,
      });
    },
    // initialData: [],
    staleTime: 1000 * 60 * 5, // 1000ms === 1s * 60 * 5
    refetchOnWindowFocus: false,
  });

  // 2. 등록
  const { mutate: createNewCanvas, isLoading: isLoadingCreate } = useMutation({
    mutationFn: createCanvas,
    onSuccess: () => queryClient.invalidateQueries(['canvases']),
    onError: err => alert(err.message),
  });

  // 3. 삭제
  const { mutate: deleteCanvasMutation } = useMutation({
    mutationFn: deleteCanvas,
    onSuccess: () => queryClient.invalidateQueries(['canvases']),
    onError: err => alert(err.message),
  });

  // API CALL
  //const { isLoading, error, execute: fetchData } = useApiRequest(getCanvases);
  // const { isLoading: isLoadingCreate, execute: createNewCanvas } =
  //   useApiRequest(createCanvas);

  // async function fetchData(params) {
  //   // const data = await fetch('http://localhost:8000/canvases')
  //   //   .then(res => res.json())
  //   //   .catch(console.error);
  //   try {
  //     setIsLoading(true);
  //     setError(null);
  //     await new Promise(resolver => setTimeout(resolver, 1000));
  //     const response = await getCanvases(params);
  //     setData(response.data);
  //   } catch (err) {
  //     setError(err);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // }

  // useEffect(() => {
  //   fetchData(
  //     { title_like: searchText },
  //     {
  //       onSuccess: response => setData(response.data),
  //     },
  //   );
  // }, [searchText, fetchData]);

  const handleDeleteItem = async id => {
    deleteCanvasMutation(id);
    // //setData(data.filter(item => item.id !== id));
    // if (confirm('삭제 하시겠습니까?') === false) {
    //   return;
    // }

    // try {
    //   await deleteCanvas(id);
    //   fetchData({ title_like: searchText });
    // } catch (err) {
    //   alert(err.message);
    // }
  };

  const handleCreateCanvas = async () => {
    createNewCanvas();
    // createNewCanvas(null, {
    //   onSuccess: () => {
    //     fetchData(
    //       { title_like: searchText },
    //       {
    //         onSuccess: response => setData(response.data),
    //       },
    //     );
    //   },
    //   onError: err => alert(err.message),
    // });
    // // try {
    // //   setIsLoadingCreate(true);
    // //   await new Promise(resolver => setTimeout(resolver, 1000));
    // //   await createCanvas();
    // //   fetchData({ title_like: searchText });
    // // } catch (err) {
    // //   alert(err.message);
    // // } finally {
    // //   setIsLoadingCreate(false);
    // // }
  };

  return (
    <>
      <div className="mb-6 flex flex-col sm:flex-row items-center justify-between">
        <div className="flex gap-2 flex-col w-full sm:flex-row mb-4 sm:mb-0">
          <SearchBar
            searchText={filter.searchText}
            onSearch={val => handleFilter('searchText', val)}
          />
          <CategoryFilter
            category={filter.category}
            onChange={val => handleFilter('category', val)}
          />
        </div>
        <ViewToggle setIsGridView={setIsGridView} isGridView={isGridView} />
      </div>
      <div className="flex justify-end mb-6">
        <Button onClick={handleCreateCanvas} loading={isLoadingCreate}>
          등록하기
        </Button>
      </div>
      {isLoading && <Loading />}
      {error && <Error message={error.message} onRetry={refetch} />}
      {!isLoading && !error && (
        <CanvasList
          filteredData={data}
          searchText={filter.searchText}
          isGridView={isGridView}
          onDeleteItem={handleDeleteItem}
        />
      )}
    </>
  );
}

export default Home;
